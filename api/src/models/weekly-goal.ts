import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { SESSION_TRACKS } from "./session.js";

export const GOAL_METRICS = ["minutes", "sessions", "output"] as const;

const weeklyGoalSchema = new Schema(
  {
    ownerId: { type: String, required: true },
    track: { type: String, enum: SESSION_TRACKS, required: true },
    metric: { type: String, enum: GOAL_METRICS, required: true },
    target: { type: Number, required: true, min: 1, max: 100000 },
    outputUnit: { type: String, trim: true, maxlength: 80, default: "" },
    unitKey: { type: String, default: "" },
  },
  { timestamps: true },
);

weeklyGoalSchema.index({ ownerId: 1, track: 1, metric: 1, unitKey: 1 }, { unique: true });

export type WeeklyGoalRecord = InferSchemaType<typeof weeklyGoalSchema>;
export const WeeklyGoal = mongoose.models.WeeklyGoal || mongoose.model("WeeklyGoal", weeklyGoalSchema);
