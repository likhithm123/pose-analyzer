import { ContributeClient } from "./contribute-client";

export const metadata = {
  title: "Contribute | PoseSnap",
  description: "Help improve our AI by uploading and labeling yoga poses.",
};

export default function ContributePage() {
  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
       <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Contribute to PoseSnap</h1>
        <p className="text-muted-foreground">
          Help us improve our AI! Upload an image of a yoga pose and provide its correct name.
        </p>
      </div>
      <ContributeClient />
    </div>
  );
}
