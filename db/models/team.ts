import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { events } from "@/content/events";

// One document per registration, with its members inside. Rules: docs/03-features.md
const memberSchema = new Schema(
  {
    name: { type: String, required: true },
    collegeEmail: { type: String, required: true }, // lower case
    personalEmail: { type: String, required: true },
    phone: { type: String, required: true }, // 10 digits, no prefix
    year: { type: Number, enum: [1, 2], required: true },
    codeforces: String, // CodeStart only
  },
  { _id: false },
);

const teamSchema = new Schema(
  {
    event: { type: String, enum: events.map((event) => event.id), required: true },
    teamId: { type: String, required: true }, // shown to the team, such as CS-014
    name: { type: String, required: true },
    nameKey: { type: String, required: true }, // the name without capitals or extra spaces
    psNumber: Number, // Turing's Playground only
    members: { type: [memberSchema], required: true }, // the first member is the leader
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// The database blocks repeats itself, because two people can submit at the same moment.
teamSchema.index({ teamId: 1 }, { unique: true });
teamSchema.index({ event: 1, nameKey: 1 }, { unique: true });
teamSchema.index({ createdAt: 1 });

export type Team = InferSchemaType<typeof teamSchema>;

export const Team = (models.Team as Model<Team>) || model<Team>("Team", teamSchema);
