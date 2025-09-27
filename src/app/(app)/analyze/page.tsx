import { AnalyzePoseClient } from "./analyze-pose-client";

export const metadata = {
  title: "Analyze Pose | Pranalyze",
  description: "Upload an image to identify a yoga pose and get analysis.",
};

export default function AnalyzePage() {
  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Analyze Pose</h1>
        <p className="text-muted-foreground">
          Upload an image of a yoga pose to get a detailed analysis from our AI instructor.
        </p>
      </div>
      <AnalyzePoseClient />
    </div>
  );
}
