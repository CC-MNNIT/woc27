One file per model. Template:

```ts
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const teamSchema = new Schema(
  {
    name: { type: String, required: true },
    members: [{ name: String, email: String }],
  },
  { timestamps: true },
);

export type Team = InferSchemaType<typeof teamSchema>;

// `models.Team ||` stops "OverwriteModelError" on hot reload in `next dev`.
export const Team = (models.Team as Model<Team>) || model<Team>("Team", teamSchema);
```
