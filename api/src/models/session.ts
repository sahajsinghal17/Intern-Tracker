import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";

export const SESSION_TRACKS = ["CP", "DSA", "DL", "DEV"] as const;

const sessionSchema = new Schema(
  {
    ownerId: {
      type: String,
      required: true,
      index: true,
    },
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
  },
  { timestamps: true },
);

export type SessionRecord = InferSchemaType<typeof sessionSchema>;

export const Session = mongoose.models.Session || mongoose.model("Session", sessionSchema);
