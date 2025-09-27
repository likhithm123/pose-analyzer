import { LiveSessionClient } from "./live-session-client";

export const metadata = {
  title: "Live Session | Pranalyze",
  description: "Get real-time feedback on your yoga poses.",
};

export default function LivePage() {
  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Live Session</h1>
        <p className="text-muted-foreground">
          Your camera feed will start automatically. The AI will provide feedback when it detects a pose.
        </p>
      </div>
      <LiveSessionClient />
    </div>
  );
}
