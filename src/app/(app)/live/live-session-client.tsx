"use client";

import { realTimePoseFeedback, type RealTimePoseFeedbackOutput } from "@/ai/flows/real-time-pose-feedback";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Sparkles, Video, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export function LiveSessionClient() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isLive, setIsLive] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<RealTimePoseFeedbackOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);

  const startCamera = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setHasCamera(true);
      } else {
        setHasCamera(false);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setHasCamera(false);
      toast({
        variant: "destructive",
        title: "Camera Error",
        description: "Could not access your camera. Please check permissions and try again.",
      });
    }
  }, [toast]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [startCamera, stopCamera]);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isLoading) return;

    setIsLoading(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const dataUri = canvas.toDataURL("image/jpeg");

      try {
        const result = await realTimePoseFeedback({
          cameraDataUri: dataUri,
        });
        setAnalysisResult(result);
      } catch (error) {
        console.error("AI feedback error:", error);
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: "Could not get feedback from the AI model.",
        });
      } finally {
        setIsLoading(false);
      }
    } else {
        setIsLoading(false);
    }
  }, [isLoading, toast]);

  const handleToggleLive = () => {
    if (isLive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsLive(false);
      setIsLoading(false);
      setAnalysisResult(null);
    } else {
      if (!streamRef.current) {
         startCamera().then(() => {
            if(streamRef.current) {
              setIsLive(true);
              captureAndAnalyze();
              intervalRef.current = setInterval(captureAndAnalyze, 5000); 
            }
         });
      } else {
          setIsLive(true);
          captureAndAnalyze();
          intervalRef.current = setInterval(captureAndAnalyze, 5000);
      }
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera /> Your Camera
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center">
            {hasCamera ? (
              <video ref={videoRef} className="w-full h-full object-cover transform -scale-x-100" muted playsInline />
            ) : (
                <div className="text-center text-muted-foreground p-4">
                  <VideoOff className="mx-auto h-12 w-12" />
                  <p className="mt-2">Camera not available or permissions denied.</p>
                </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        </CardContent>
      </Card>
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={handleToggleLive} className="w-full" disabled={!hasCamera}>
              {isLive ? (
                <>
                  <VideoOff className="mr-2 h-4 w-4" /> Stop Session
                </>
              ) : (
                <>
                  <Video className="mr-2 h-4 w-4" /> Start Session
                </>
              )}
            </Button>
          </CardContent>
        </Card>
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-accent" /> AI Feedback
            </CardTitle>
          </CardHeader>
          <CardContent className="min-h-[150px]">
            {isLoading && isLive ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                    <span>Analyzing...</span>
                </div>
              </div>
            ) : analysisResult ? (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-primary font-headline">{analysisResult.poseName}</h3>
                <p className="text-sm text-foreground/90">{analysisResult.feedback}</p>
              </div>
            ) : (
                <p className="text-sm text-muted-foreground">Your feedback will appear here once you start a session.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
