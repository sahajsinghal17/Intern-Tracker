import mongoose, { Schema } from "mongoose";
import type { InferSchemaType } from "mongoose";
import { SESSION_TRACKS } from "./session.js";

const outputUnitSchema = new Schema(
  {
    ownerId: { type: String, required: true },
    track: { type: String, enum: SESSION_TRACKS, required: true },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    unitKey: { type: String, required: true },
  },
  { timestamps: true },
);

outputUnitSchema.index({ ownerId: 1, track: 1, unitKey: 1 }, { unique: true });

export type OutputUnitRecord = InferSchemaType<typeof outputUnitSchema>;
export const OutputUnit = mongoose.models.OutputUnit || mongoose.model("OutputUnit", outputUnitSchema);
