import mongoose from "mongoose";
import { io } from "next/cache";

// Call `await connectDB()` before using any model. Safe to call everywhere:
// Mongoose reuses the existing connection, so this does not open new ones.
export async function connectDB() {
  // Keeps DB work out of `next build` prerendering; resolves immediately at request time and inside "use cache".
  await io();
  return mongoose.connect(process.env.DATABASE_URL!, {
    dbName: "woc27",
    serverSelectionTimeoutMS: 5000,
  });
}
