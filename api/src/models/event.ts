import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";

export const EVENT_TYPES = ["contest", "coursework", "project_milestone"] as const;
export const EVENT_STATUSES = ["upcoming", "completed", "cancelled"] as const;

const eventSchema = new Schema(
  {
    ownerId: { type: String, required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project" },
    type: { type: String, enum: EVENT_TYPES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    startAt: { type: Date, required: true },
    endAt: { type: Date },
    isAllDay: { type: Boolean, default: true },
    registrationDeadline: { type: Date },
    link: { type: String, trim: true, maxlength: 2048 },
    notes: { type: String, trim: true, maxlength: 5000 },
    status: { type: String, enum: EVENT_STATUSES, default: "upcoming", required: true },
    milestoneStatus: { type: String, enum: ["planned", "in_progress", "completed"], default: "planned" },
    evidenceLinks: { type: [String], default: [] },
  },
  { timestamps: true },
);

export type EventRecord = InferSchemaType<typeof eventSchema>;
export const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
