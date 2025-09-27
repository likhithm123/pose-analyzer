import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { ArrowRight, Camera, HeartPulse, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-home');

  const featureCards = [
    {
      title: "Live Session",
      description: "Get real-time feedback on your yoga poses from our AI instructor.",
      href: "/live",
      icon: Camera,
    },
    {
      title: "Analyze Pose",
      description: "Upload an image to identify a pose and receive detailed analysis.",
      href: "/analyze",
      icon: Upload,
    },
    {
      title: "Pose Benefits",
      description: "Explore the benefits and calories burned for various yoga poses.",
      href: "/benefits",
      icon: HeartPulse,
    },
  ];

  return (
    <div className="w-full h-full flex flex-col gap-8">
      <section className="relative w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden shadow-lg">
        {heroImage && (
            <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                data-ai-hint={heroImage.imageHint}
                priority
            />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 p-8 text-white">
          <h1 className="text-4xl md:text-6xl font-bold font-headline drop-shadow-lg">
            Master Your Practice
          </h1>
          <p className="mt-2 md:text-xl max-w-2xl drop-shadow-md">
            Use the power of AI to perfect your yoga poses, get instant feedback, and track your progress.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link href="/live">Start Live Session <ArrowRight className="ml-2" /></Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold font-headline text-center mb-8">Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {featureCards.map((feature) => (
            <Card key={feature.title} className="hover:shadow-xl transition-shadow duration-300 group">
              <CardHeader className="flex flex-row items-center gap-4">
                 <div className="bg-primary/10 text-primary p-3 rounded-lg">
                    <feature.icon className="h-6 w-6" />
                 </div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{feature.description}</CardDescription>
                <Button variant="outline" asChild className="mt-4 w-full">
                    <Link href={feature.href}>
                        Go to {feature.title} <ArrowRight className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
