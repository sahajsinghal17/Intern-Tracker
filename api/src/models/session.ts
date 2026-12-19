import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";

export const SESSION_TRACKS = ["CP", "DSA", "DL", "DEV"] as const;
export const CP_PLATFORMS = ["Codeforces", "AtCoder", "CodeChef", "CSES", "Other"] as const;
export const CP_ACTIVITY_TYPES = ["Problem", "Contest", "Upsolve"] as const;
export const DSA_DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;
export const DL_MATERIAL_TYPES = ["Course", "Paper", "Experiment", "Project"] as const;
export const DEV_WORK_TYPES = ["Feature", "Bug fix", "Learning", "Release"] as const;

const sessionDetailsSchema = new Schema(
  {
    platform: { type: String, enum: CP_PLATFORMS },
    activityType: { type: String, enum: CP_ACTIVITY_TYPES },
    pattern: { type: String, trim: true, maxlength: 100 },
    difficulty: { type: String, enum: DSA_DIFFICULTIES },
    materialType: { type: String, enum: DL_MATERIAL_TYPES },
    topic: { type: String, trim: true, maxlength: 160 },
    projectName: { type: String, trim: true, maxlength: 120 },
    workType: { type: String, enum: DEV_WORK_TYPES },
  },
  { _id: false },
);

const sessionSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
    projectId: { type: Schema.Types.ObjectId, ref: "Project" },
    track: {
      type: String,
      enum: SESSION_TRACKS,
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
    },
    link: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
      validate: {
        validator(value: string) {
          try {
            const parsed = new URL(value);
            return parsed.protocol === "http:" || parsed.protocol === "https:";
          } catch {
            return false;
          }
        },
        message: "Link must be a valid HTTP or HTTPS URL.",
      },
    },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    result: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 10000,
    },
    outputQuantity: {
      type: Number,
      min: 1,
      max: 100000,
      validate: { validator: Number.isInteger, message: "Output quantity must be a whole number." },
    },
    outputUnit: { type: String, trim: true, maxlength: 80 },
    details: { type: sessionDetailsSchema, default: () => ({}) },
  },
  { timestamps: true },
);

export type SessionRecord = InferSchemaType<typeof sessionSchema>;

export const Session = mongoose.models.Session || mongoose.model("Session", sessionSchema);
