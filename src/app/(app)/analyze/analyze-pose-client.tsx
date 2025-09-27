"use client";

import { summarizeUploadedPose, type SummarizeUploadedPoseOutput } from "@/ai/flows/summarize-uploaded-pose";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Upload, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState, useRef, type ChangeEvent } from "react";

export function AnalyzePoseClient() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dataUri, setDataUri] = useState<string | null>(null);
  const [result, setResult] = useState<SummarizeUploadedPoseOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setResult(null);
      setFile(selectedFile);

      const reader = new FileReader();
      reader.onloadend = () => {
        setDataUri(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);

      const previewUrl = URL.createObjectURL(selectedFile);
      setPreview(previewUrl);
    }
  };

  const handleAnalyze = async () => {
    if (!dataUri) {
      toast({
        variant: "destructive",
        title: "No Image",
        description: "Please upload an image first.",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const analysisResult = await summarizeUploadedPose({ photoDataUri: dataUri });
      setResult(analysisResult);
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not analyze the image. Please try another one.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <Card>
        <CardHeader>
          <CardTitle>Upload Your Pose</CardTitle>
          <CardDescription>Click to upload or drag and drop an image file.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div 
            className="aspect-video border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors bg-muted/20"
            onClick={() => fileInputRef.current?.click()}
          >
            {preview ? (
              <Image src={preview} alt="Pose preview" width={800} height={600} className="w-full h-full object-contain rounded-md" />
            ) : (
              <div className="text-center p-4 text-muted-foreground">
                <Upload className="mx-auto h-12 w-12" />
                <p className="mt-2 text-sm">No image selected</p>
              </div>
            )}
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/png, image/jpeg, image/webp"
              onChange={handleFileChange}
            />
          </div>
          <Button onClick={handleAnalyze} className="w-full" disabled={!file || isLoading}>
            <Sparkles className="mr-2 h-4 w-4" />
            {isLoading ? "Analyzing..." : "Analyze Pose"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Analysis Results</CardTitle>
          <CardDescription>Here's what our AI instructor thinks about the pose.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-6">
                <Skeleton className="h-8 w-1/2" />
                <div className="space-y-2">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
                 <div className="space-y-2">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/6" />
                </div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-primary font-headline">{result.poseName}</h2>
              <div>
                <h3 className="font-semibold text-lg">Key Alignment Points</h3>
                <p className="text-muted-foreground">{result.keyAlignmentPoints}</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg">Potential Benefits</h3>
                <p className="text-muted-foreground">{result.potentialBenefits}</p>
              </div>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-10">
              <p>Your analysis will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
