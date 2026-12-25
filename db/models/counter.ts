import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

// Numbers that only go up: the last team number of each event, and recent tries to submit (these expire).
const counterSchema = new Schema(
  {
    _id: { type: String, required: true },
    value: { type: Number, required: true },
    expiresAt: Date,
  },
  { versionKey: false },
);

counterSchema.index({ expiresAt: 1 });

export type Counter = InferSchemaType<typeof counterSchema>;

export const Counter = (models.Counter as Model<Counter>) || model<Counter>("Counter", counterSchema);

/** Adds one and returns the new value. Safe when many people do it at once. */
export async function countUp(id: string, expiresAt?: Date): Promise<number> {
  const add = () =>
    Counter.findOneAndUpdate(
      { _id: id },
      { $inc: { value: 1 }, ...(expiresAt && { $setOnInsert: { expiresAt } }) },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // Two people can create the same counter at once. The one who loses finds it there the second time.
  const counter = await add().catch((error) => (error?.code === 11000 ? add() : Promise.reject(error)));
  return counter!.value;
}
