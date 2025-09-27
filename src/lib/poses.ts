export const yogaPoses = [
  "Warrior I",
  "Warrior II",
  "Warrior III",
  "Downward-Facing Dog",
  "Upward-Facing Dog",
  "Triangle Pose",
  "Mountain Pose",
  "Tree Pose",
  "Cobra Pose",
  "Chair Pose",
  "Child's Pose",
  "Cat-Cow Pose",
  "Plank Pose",
  "Bridge Pose",
] as const;

export type YogaPose = (typeof yogaPoses)[number];
