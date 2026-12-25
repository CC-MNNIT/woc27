import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// One record per person per event, so that nobody can be in two teams for the same event.
//
// This is not a unique index on Team, because Azure Cosmos DB for MongoDB ignores values inside arrays
// in unique and compound indexes: https://learn.microsoft.com/azure/cosmos-db/mongodb/indexing
// The rule sits in `_id` instead, which every MongoDB keeps unique without any index to set up.
const signupSchema = new Schema(
  {
    _id: { type: String, required: true }, // such as codestart:riya.20260000@mnnit.ac.in
    request: { type: String, required: true }, // the submission that holds this place
    heldAt: { type: Date, required: true },
  },
  { versionKey: false },
);

export type Signup = InferSchemaType<typeof signupSchema>;

export const Signup = (models.Signup as Model<Signup>) || model<Signup>("Signup", signupSchema);
