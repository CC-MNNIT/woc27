import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { events } from "@/content/events";

// One document per registration, with its members inside. Rules: docs/03-features.md & docs/00-overview.md
const memberSchema = new Schema(
  {
    name: { type: String, required: true },
    collegeEmail: { type: String, required: true }, // lower case
    personalEmail: { type: String, required: true },
    phone: { type: String, required: true }, // 10 digits, no prefix
    year: { type: Number, enum: [1, 2], required: true },
    codeforces: String, // CodeStart only
    github: String, // the username from their profile link; DevJam and Turing's Playground only
    verified: { type: Boolean, default: false }, // leader is auto-verified
    verifiedAt: Date,
    declined: { type: Boolean, default: false },
  },
  { _id: false },
);

// Sent before development starts, by DevJam teams. Older Turing's Playground teams may have one too, which nothing shows.
const abstractSchema = new Schema(
  {
    driveUrl: { type: String, required: true },
    submittedAt: { type: Date, required: true },
    updatedAt: { type: Date, required: true },
  },
  { _id: false },
);

// Sent at the end of development.
const finalSchema = new Schema(
  {
    pptUrl: { type: String, required: true },
    repoUrl: { type: String, required: true }, // GitHub; Turing's Playground may use Kaggle
    liveUrl: String,
    submittedAt: { type: Date, required: true },
    updatedAt: { type: Date, required: true },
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
    stack: { type: new Schema({ tags: [String], tools: String }, { _id: false }) }, // DevJam only
    mentorId: String, // a Mentor's _id; DevJam and Turing's Playground only
    mentorByHand: Boolean, // an organiser picked this mentor, so the round robin leaves it alone
    leaderEmail: String, // lower case; legacy records fall back to members[0].collegeEmail
    status: { type: String, enum: ["pending", "confirmed"], default: "pending" },
    abstract: abstractSchema,
    final: finalSchema,
    members: { type: [memberSchema], required: true }, // the first member is the leader
  },
  { timestamps: true },
);

// The database blocks repeats itself, because two people can submit at the same moment.
teamSchema.index({ teamId: 1 }, { unique: true });
teamSchema.index({ event: 1, nameKey: 1 }, { unique: true });
teamSchema.index({ "members.collegeEmail": 1 });
teamSchema.index({ event: 1, status: 1 });
teamSchema.index({ createdAt: 1 });

export type Team = InferSchemaType<typeof teamSchema>;

export const Team = (models.Team as Model<Team>) || model<Team>("Team", teamSchema);
