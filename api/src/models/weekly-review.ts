import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";

const weeklyReviewSchema = new Schema(
  {
    ownerId: { type: String, required: true },
    weekStart: { type: Date, required: true },
    wins: { type: String, trim: true, maxlength: 5000, default: "" },
    difficulties: { type: String, trim: true, maxlength: 5000, default: "" },
    nextFocus: { type: String, trim: true, maxlength: 5000, default: "" },
  },
  { timestamps: true },
);

weeklyReviewSchema.index({ ownerId: 1, weekStart: 1 }, { unique: true });

export type WeeklyReviewRecord = InferSchemaType<typeof weeklyReviewSchema>;
export const WeeklyReview =
  mongoose.models.WeeklyReview || mongoose.model("WeeklyReview", weeklyReviewSchema);
