import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// Google accounts that may open /organisers without the password. _id is the email, lower case.
const adminSchema = new Schema({ _id: { type: String, required: true } }, { timestamps: true });

export type Admin = InferSchemaType<typeof adminSchema>;

export const Admin = (models.Admin as Model<Admin>) || model<Admin>("Admin", adminSchema);
