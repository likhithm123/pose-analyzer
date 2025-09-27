"use client";

import { realTimePoseFeedback } from "@/ai/flows/real-time-pose-feedback";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { YogaPose } from "@/lib/poses";
import { Camera, Sparkles, Video, VideoOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export function LiveSessionClient({ poses }: { poses: readonly YogaPose[] }) {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const [isLive, setIsLive] = useState(false);
  const [feedback, setFeedback] = useState<string | null>("Your feedback will appear here once you start a session.");
  const [selectedPose, setSelectedPose] = useState<YogaPose>(poses[0]);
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
          currentPose: selectedPose,
        });
        setFeedback(result.feedback);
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
  }, [selectedPose, isLoading, toast]);

  const handleToggleLive = () => {
    if (isLive) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsLive(false);
      setIsLoading(false);
      setFeedback("Session stopped. Your feedback will appear here once you start a new session.");
    } else {
      if (!streamRef.current) {
         startCamera().then(() => {
            if(streamRef.current) {
              setIsLive(true);
              setFeedback("Starting session...")
              captureAndAnalyze();
              intervalRef.current = setInterval(captureAndAnalyze, 5000); 
            }
         });
      } else {
          setIsLive(true);
          setFeedback("Starting session...")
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
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select a Pose</label>
              <Select
                value={selectedPose}
                onValueChange={(value) => setSelectedPose(value as YogaPose)}
                disabled={isLive}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a yoga pose" />
                </SelectTrigger>
                <SelectContent>
                  {poses.map((pose) => (
                    <SelectItem key={pose} value={pose}>
                      {pose}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
            ) : (
              <p className="text-sm text-foreground/90">{feedback}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
