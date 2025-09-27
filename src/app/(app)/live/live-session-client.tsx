
"use client";

import { realTimePoseFeedback, type RealTimePoseFeedbackOutput } from "@/ai/flows/real-time-pose-feedback";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, Sparkles, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export function LiveSessionClient() {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [analysisResult, setAnalysisResult] = useState<RealTimePoseFeedbackOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  
  const captureAndAnalyze = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !streamRef.current || isLoading) return;

    setIsLoading(true);
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (context) {
      // Set canvas dimensions based on the video element's rendered size
      canvas.width = video.clientWidth;
      canvas.height = video.clientHeight;

      // Draw the video frame onto the canvas, fitting it while preserving aspect ratio
      const videoAspectRatio = video.videoWidth / video.videoHeight;
      const canvasAspectRatio = canvas.width / canvas.height;
      let drawWidth = canvas.width;
      let drawHeight = canvas.height;
      let x = 0;
      let y = 0;

      if (videoAspectRatio > canvasAspectRatio) {
        drawHeight = canvas.width / videoAspectRatio;
        y = (canvas.height - drawHeight) / 2;
      } else {
        drawWidth = canvas.height * videoAspectRatio;
        x = (canvas.width - drawWidth) / 2;
      }

      context.drawImage(video, x, y, drawWidth, drawHeight);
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
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Camera not supported by this browser.");
        }

        const videoConstraints: MediaTrackConstraints = {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        };

        if (isMobile) {
          videoConstraints.facingMode = 'environment';
        }

        const stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasCameraPermission(true);
        if (!intervalRef.current) {
          intervalRef.current = setInterval(captureAndAnalyze, 3000);
        }
      } catch (err) {
        console.error("Error accessing camera:", err);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Error",
          description: "Could not access your camera. Please check permissions and try again.",
        });
      }
    };

    if (isMobile !== undefined) {
      getCameraPermission();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [isMobile, toast, captureAndAnalyze]);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera /> Your Camera
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-muted rounded-lg overflow-hidden flex items-center justify-center relative">
            <video ref={videoRef} className="w-full h-full object-cover" muted playsInline autoPlay />
            {!hasCameraPermission && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-center text-white p-4">
                  <div>
                    <VideoOff className="mx-auto h-12 w-12" />
                    <p className="mt-2 font-semibold">Camera Access Denied</p>
                    <p className="text-sm">Please enable camera permissions to start your live session.</p>
                  </div>
                </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
          {!hasCameraPermission && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access in your browser settings to use this feature. You may need to refresh the page after granting permissions.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" /> AI Feedback
          </CardTitle>
        </CardHeader>
        <CardContent className="min-h-[220px]">
          {isLoading && !analysisResult ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-1/2" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
              <div className="space-y-2 pt-4">
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ) : analysisResult ? (
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-primary font-headline">{analysisResult.poseName}</h3>
              <p className="text-sm text-foreground/90">{analysisResult.feedback}</p>
              
              {analysisResult.poseName !== "No pose detected." && (
                <div className="space-y-2 pt-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-muted-foreground">Alignment Score</span>
                    <span className="text-primary">{analysisResult.alignmentScore}%</span>
                  </div>
                  <Progress value={analysisResult.alignmentScore} className="h-2" />
                </div>
              )}
            </div>
          ) : (
              <p className="text-sm text-muted-foreground">Point your camera at a yoga pose. Feedback will appear here automatically.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
