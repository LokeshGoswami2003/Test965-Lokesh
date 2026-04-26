export type ReleaseStatus = "planned" | "ongoing" | "done";

export type Release = {
  id: number;
  name: string;
  dueDate: string;
  additionalInfo: string;
  completedSteps: number[];
  status: ReleaseStatus;
};
