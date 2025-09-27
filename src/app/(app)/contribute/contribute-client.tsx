"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Upload, Send } from "lucide-react";
import Image from "next/image";
import { useState, useRef, type ChangeEvent } from "react";

export function ContributeClient() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [poseName, setPoseName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile);
      setPreview(previewUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !poseName) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please upload an image and provide a pose name.",
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast({
      title: "Contribution Received!",
      description: "Thank you for helping improve PoseSnap.",
    });

    setFile(null);
    setPreview(null);
    setPoseName("");
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
    setIsSubmitting(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload and Label</CardTitle>
        <CardDescription>Your contributions are valuable for training our AI model.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Pose Image</label>
            <div 
              className="aspect-video border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors bg-muted/20"
              onClick={() => fileInputRef.current?.click()}
            >
              {preview ? (
                <Image src={preview} alt="Pose preview" width={800} height={600} className="w-full h-full object-contain rounded-md" />
              ) : (
                <div className="text-center p-4 text-muted-foreground">
                  <Upload className="mx-auto h-12 w-12" />
                  <p className="mt-2 text-sm">Click or drag to upload</p>
                </div>
              )}
              <Input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                onChange={handleFileChange}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="poseName" className="text-sm font-medium">Pose Name</label>
            <Input 
              id="poseName" 
              placeholder="e.g., Warrior II" 
              value={poseName}
              onChange={(e) => setPoseName(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting || !file || !poseName}>
            <Send className="mr-2 h-4 w-4" />
            {isSubmitting ? "Submitting..." : "Submit Contribution"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
