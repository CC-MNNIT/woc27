import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// Authenticated MNNIT students (1st and 2nd year: registration numbers starting with 2025 or 2026).
const userSchema = new Schema(
  {
    email: { type: String, required: true }, // lower case @mnnit.ac.in
    name: { type: String, required: true },
    regNo: { type: String, required: true },
    year: { type: Number, enum: [1, 2], required: true },
    picture: String,
    lastLoginAt: { type: Date, required: true },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });

export type User = InferSchemaType<typeof userSchema>;

export const User = (models.User as Model<User>) || model<User>("User", userSchema);
