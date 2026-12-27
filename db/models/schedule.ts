import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// One document, _id "schedule": the dates organisers set on /organisers. Missing means the defaults in lib/teams/dates.ts.
const scheduleSchema = new Schema(
  {
    _id: { type: String, required: true },
    opensAt: { type: Date, required: true },
    closesAt: { type: Date, required: true },
    abstractOpens: { type: Date, required: true },
    abstractCloses: { type: Date, required: true },
    finalOpens: { type: Date, required: true },
    finalCloses: { type: Date, required: true },
    // Added later, so documents saved before may not have these.
    inauguration: Date,
    mentors: Date,
    contest: Date,
    devjamStarts: Date,
    devjamMidFrom: Date,
    devjamMidTo: Date,
    devjamFinalOpens: Date,
    devjamFinalCloses: Date,
    devjamJudgingFrom: Date,
    devjamJudgingTo: Date,
    devjamRound2Starts: Date,
    devjamRound2Ends: Date,
    devjamFinalsFrom: Date,
    devjamFinalsTo: Date,
    turingStarts: Date,
    turingAbstractOpens: Date,
    turingAbstractCloses: Date,
    turingMidFrom: Date,
    turingMidTo: Date,
    turingFinalsFrom: Date,
    turingFinalsTo: Date,
  },
  { timestamps: true },
);

export type Schedule = InferSchemaType<typeof scheduleSchema>;

export const Schedule = (models.Schedule as Model<Schedule>) || model<Schedule>("Schedule", scheduleSchema);
