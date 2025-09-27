import { LiveSessionClient } from "./live-session-client";
import { yogaPoses } from "@/lib/poses";

export const metadata = {
  title: "Live Session | PoseSnap",
  description: "Get real-time feedback on your yoga poses.",
};

export default function LivePage() {
  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Live Session</h1>
        <p className="text-muted-foreground">
          Use your camera to get real-time feedback on your yoga pose. Select a pose and press start.
        </p>
      </div>
      <LiveSessionClient poses={yogaPoses} />
    </div>
  );
}
