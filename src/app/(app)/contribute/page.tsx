import { ContributeClient } from "./contribute-client";

export const metadata = {
  title: "Evaluate AI | Pranalyze",
  description: "Help us evaluate and improve our AI by labeling yoga poses.",
};

export default function ContributePage() {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6">
       <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Evaluate our AI</h1>
        <p className="text-muted-foreground">
          Help us measure our model's performance. Upload a pose and tell us if the AI's prediction is correct.
        </p>
      </div>
      <ContributeClient />
    </div>
  );
}
