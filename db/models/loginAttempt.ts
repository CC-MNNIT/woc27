import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// How many wrong passwords the organiser page got in one stretch of time. Rules: lib/organisers/attempts.ts
// The id says who and when. Addresses are scrambled in it, never stored as they are.
const loginAttemptSchema = new Schema(
  {
    _id: { type: String, required: true },
    count: { type: Number, required: true },
    expires: { type: Date, required: true },
  },
  { versionKey: false },
);

export type LoginAttempt = InferSchemaType<typeof loginAttemptSchema>;

export const LoginAttempt =
  (models.LoginAttempt as Model<LoginAttempt>) || model<LoginAttempt>("LoginAttempt", loginAttemptSchema);
