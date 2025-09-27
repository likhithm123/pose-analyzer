"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Upload, Sparkles, ThumbsUp, ThumbsDown, Send, RefreshCw, CheckCircle, XCircle } from "lucide-react";
import Image from "next/image";
import { useState, useRef, type ChangeEvent } from "react";
import { summarizeUploadedPose, type SummarizeUploadedPoseOutput } from "@/ai/flows/summarize-uploaded-pose";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { yogaPoses, type YogaPose } from "@/lib/poses";
import { Skeleton } from "@/components/ui/skeleton";

type PageState = 'initial' | 'analyzing' | 'feedback' | 'corrected' | 'submitted';

export function ContributeClient() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Component State
  const [pageState, setPageState] = useState<PageState>('initial');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dataUri, setDataUri] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<SummarizeUploadedPoseOutput | null>(null);
  const [correctedPose, setCorrectedPose] = useState<YogaPose | "">("");

  // Derived State
  const isLoading = pageState === 'analyzing';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPageState('analyzing');
      setPrediction(null);
      setCorrectedPose("");

      const reader = new FileReader();
      reader.onloadend = () => {
        const resultUri = reader.result as string;
        setDataUri(resultUri);
        handleAnalyze(resultUri);
      };
      reader.readAsDataURL(selectedFile);

      const previewUrl = URL.createObjectURL(selectedFile);
      setPreview(previewUrl);
    }
  };

  const handleAnalyze = async (photoDataUri: string) => {
    try {
      const analysisResult = await summarizeUploadedPose({ photoDataUri });
      setPrediction(analysisResult);
      setPageState('feedback');
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not analyze the image. Please try again.",
      });
      handleReset();
    }
  };

  const handleFeedback = (isCorrect: boolean) => {
    if (isCorrect) {
      // This is a True Positive
      handleSubmit("True Positive", prediction!.poseName);
    } else {
      // This is a False Positive for the predicted class
      setPageState('corrected');
    }
  };

  const handleCorrectedSubmit = () => {
    if (correctedPose) {
      // This is also a False Negative for the correctedPose class
      handleSubmit("False Positive", prediction!.poseName, correctedPose);
    } else {
      toast({
        variant: 'destructive',
        title: 'Please select the correct pose.'
      })
    }
  }

  const handleSubmit = async (result: string, predicted: string, actual?: string) => {
    setPageState('submitted');
    console.log({
      result, // "True Positive" or "False Positive"
      predicted,
      actual: actual || predicted, // The ground truth
      image: 'omitted for brevity'
    });
    
    // In a real app, you'd send this data to your backend for storage.
    // e.g., await saveEvaluation({ result, predicted, actual, dataUri });
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Feedback Received!",
      description: "Thank you for helping improve our AI.",
    });
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setDataUri(null);
    setPrediction(null);
    setCorrectedPose("");
    setPageState('initial');
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
        <Card>
            <CardHeader>
                <CardTitle>Evaluate AI Prediction</CardTitle>
                <CardDescription>Upload a pose and tell us if our AI gets it right.</CardDescription>
            </CardHeader>
            <CardContent>
                <div 
                  className="aspect-video border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors bg-muted/20"
                  onClick={() => pageState === 'initial' && fileInputRef.current?.click()}
                >
                  {preview ? (
                    <Image src={preview} alt="Pose preview" width={800} height={600} className="w-full h-full object-contain rounded-md" />
                  ) : (
                    <div className="text-center p-4 text-muted-foreground">
                      <Upload className="mx-auto h-12 w-12" />
                      <p className="mt-2 text-sm">Click to upload an image</p>
                    </div>
                  )}
                  <Input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={handleFileChange}
                    disabled={pageState !== 'initial'}
                  />
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>AI Analysis</CardTitle>
                <CardDescription>Here's what our AI instructor thinks.</CardDescription>
            </CardHeader>
            <CardContent className="min-h-[250px] flex flex-col justify-center">
              {pageState === 'initial' && (
                <div className="text-center text-muted-foreground py-10">
                  <Sparkles className="mx-auto h-12 w-12" />
                  <p className="mt-2">Upload an image to see the AI's prediction.</p>
                </div>
              )}

              {pageState === 'analyzing' && (
                <div className="flex flex-col items-center justify-center gap-4 text-muted-foreground">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <p>Analyzing pose...</p>
                    <Skeleton className="h-6 w-3/4 mt-4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
              )}

              {pageState === 'feedback' && prediction && (
                <div className="space-y-4 text-center">
                    <p className="text-muted-foreground">Our AI predicts this is:</p>
                    <h2 className="text-3xl font-bold text-primary font-headline">{prediction.poseName}</h2>
                    <p className="font-semibold pt-4">Is this correct?</p>
                    <div className="flex justify-center gap-4">
                        <Button variant="outline" onClick={() => handleFeedback(true)}><ThumbsUp className="mr-2"/> Yes (True Positive)</Button>
                        <Button variant="outline" onClick={() => handleFeedback(false)}><ThumbsDown className="mr-2"/> No (False Positive)</Button>
                    </div>
                </div>
              )}

              {pageState === 'corrected' && (
                  <div className="space-y-4">
                      <p className="text-muted-foreground">You indicated the prediction was wrong. What was the correct pose?</p>
                      <Select value={correctedPose} onValueChange={(value) => setCorrectedPose(value as YogaPose)}>
                          <SelectTrigger>
                              <SelectValue placeholder="Select the correct pose..." />
                          </SelectTrigger>
                          <SelectContent>
                              {yogaPoses.map(pose => (
                                  <SelectItem key={pose} value={pose}>{pose}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                      <Button onClick={handleCorrectedSubmit} className="w-full">
                          <Send className="mr-2"/> Submit Correction
                      </Button>
                  </div>
              )}

              {pageState === 'submitted' && (
                <div className="text-center space-y-4 text-muted-foreground">
                    <CheckCircle className="mx-auto h-12 w-12 text-green-500"/>
                    <h3 className="text-xl font-semibold text-foreground">Thank You!</h3>
                    <p>Your feedback is valuable for improving our model's accuracy and recall.</p>
                    <Button onClick={handleReset} variant="outline" className="w-full"><RefreshCw className="mr-2"/> Evaluate Another</Button>
                </div>
              )}
            </CardContent>
        </Card>
    </div>
  );
}
