
"use client";

import { realTimePoseFeedback, type RealTimePoseFeedbackOutput } from "@/ai/flows/real-time-pose-feedback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Sparkles, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";

export function LiveSessionClient() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [analysisResult, setAnalysisResult] = useState<RealTimePoseFeedbackOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCamera, setHasCamera] = useState(true);
  const [isMobileChecked, setIsMobileChecked] = useState(false);

  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !streamRef.current || isLoading) return;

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
        // Silently fail to avoid spamming toasts
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
    }
  }, [isLoading]);
  
  const startLiveSession = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const videoConstraints: MediaTrackConstraints = {
          width: 1280,
          height: 720,
        };

        if (isMobile) {
          videoConstraints.facingMode = 'environment';
        }

        const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setHasCamera(true);
        // Start analysis loop
        intervalRef.current = setInterval(captureAndAnalyze, 3000);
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
  }, [toast, captureAndAnalyze, isMobile]);

  const stopLiveSession = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (isMobile !== undefined) {
      setIsMobileChecked(true);
    }
  }, [isMobile]);

  useEffect(() => {
    if (isMobileChecked) {
      startLiveSession();
    }
    return () => {
      stopLiveSession();
    };
  }, [isMobileChecked, startLiveSession, stopLiveSession]);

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
              <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />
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
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-accent" /> AI Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="min-h-[220px]">
          {isLoading && !analysisResult ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                  <span>Waiting for pose...</span>
              </div>
            </div>
          ) : analysisResult ? (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-primary font-headline">{analysisResult.poseName}</h3>
              <p className="text-sm text-foreground/90">{analysisResult.feedback}</p>
            </div>
          ) : (
              <p className="text-sm text-muted-foreground">Point your camera at a yoga pose. Feedback will appear here automatically.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
