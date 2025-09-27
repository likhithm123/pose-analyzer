import { BenefitsClient } from "./benefits-client";

export const metadata = {
  title: "Pose Benefits | Pranalyze",
  description: "Learn about the benefits and calories burned for different yoga poses.",
};

export default function BenefitsPage() {
  return (
    <div className="w-full h-full flex flex-col gap-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold font-headline tracking-tight sm:text-3xl">Pose Benefits</h1>
        <p className="text-muted-foreground">
          Select a yoga pose to learn about its benefits, estimated calories burned, and see an AI-generated image.
        </p>
      </div>
      <BenefitsClient />
    </div>
  );
}
