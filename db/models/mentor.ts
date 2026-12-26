import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// CC members who mentor DevJam and Turing's Playground teams. Teams point at one with Team.mentorId.
const mentorSchema = new Schema(
  {
    _id: { type: String, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true }, // WhatsApp, 10 digits, no prefix; teams see it
    events: { type: [String], required: true }, // "devjam", "turing"
    stacks: { type: [String], default: [] }, // DevJam stack tags they know
  },
  { timestamps: true },
);

mentorSchema.index({ createdAt: 1 });

export type Mentor = InferSchemaType<typeof mentorSchema>;

export const Mentor = (models.Mentor as Model<Mentor>) || model<Mentor>("Mentor", mentorSchema);
