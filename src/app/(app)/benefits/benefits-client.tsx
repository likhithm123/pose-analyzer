"use client";

import { useState } from "react";
import { getPoseBenefits, type GetPoseBenefitsOutput } from "@/ai/flows/get-pose-benefits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { yogaPoses, type YogaPose } from "@/lib/poses";
import { Flame, HeartPulse, Sparkles } from "lucide-react";

export function BenefitsClient() {
  const { toast } = useToast();
  const [selectedPose, setSelectedPose] = useState<YogaPose | "">("");
  const [result, setResult] = useState<GetPoseBenefitsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handlePoseSelect = async (pose: YogaPose | "") => {
    setSelectedPose(pose);
    if (!pose) {
      setResult(null);
      return;
    }

    setIsLoading(true);
    setResult(null);
    try {
      const benefitsResult = await getPoseBenefits({ poseName: pose });
      setResult(benefitsResult);
    } catch (error) {
      console.error("Error fetching benefits:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not fetch details for this pose. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="md:col-span-1 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Select a Pose</CardTitle>
            <CardDescription>Choose a yoga pose to learn more about it.</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedPose} onValueChange={handlePoseSelect} disabled={isLoading}>
              <SelectTrigger>
                <SelectValue placeholder="Select a yoga pose..." />
              </SelectTrigger>
              <SelectContent>
                {yogaPoses.map((pose) => (
                  <SelectItem key={pose} value={pose}>
                    {pose}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      <div className="md:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>AI Insights</CardTitle>
            <CardDescription>Benefits and estimates from our AI instructor.</CardDescription>
          </CardHeader>
          <CardContent className="min-h-[260px]">
            {isLoading ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
                <div className="space-y-2">
                  <Skeleton className="h-6 w-1/3" />
                  <Skeleton className="h-4 w-4/6" />
                </div>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2 mb-1">
                    <HeartPulse className="text-primary" />
                    Potential Benefits
                  </h3>
                  <p className="text-muted-foreground text-sm">{result.benefits}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-lg flex items-center gap-2 mb-1">
                    <Flame className="text-primary" />
                    Calories Burned
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    Est. <span className="font-bold text-foreground">{result.caloriesBurnt}</span> per 30 minutes.
                  </p>
                  <p className="text-xs text-muted-foreground/80 mt-1">
                    This is an estimate for an average person and can vary based on individual factors.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-10 flex flex-col items-center justify-center h-full">
                <Sparkles className="h-10 w-10 mx-auto mb-2" />
                <p>Select a pose to see its benefits.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
