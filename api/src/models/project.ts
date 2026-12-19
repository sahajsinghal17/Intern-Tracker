import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";

export const PROJECT_STATUSES = ["active", "paused", "completed"] as const;

const projectSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 5000, default: "" },
    status: { type: String, enum: PROJECT_STATUSES, default: "active", required: true },
    techStack: { type: [String], default: [] },
    repositoryUrl: { type: String, trim: true, maxlength: 2048, default: "" },
    demoUrl: { type: String, trim: true, maxlength: 2048, default: "" },
  },
  { timestamps: true },
);

projectSchema.index({ ownerId: 1, name: 1 }, { unique: true });

export type ProjectRecord = InferSchemaType<typeof projectSchema>;
export const Project = mongoose.models.Project || mongoose.model("Project", projectSchema);
