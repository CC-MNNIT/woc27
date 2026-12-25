import mongoose from "mongoose";
import { connection } from "next/server";

// Call `await connectDB()` before using any model. Safe to call everywhere:
// Mongoose reuses the existing connection, so this does not open new ones.
export async function connectDB() {
  // Run DB work at request time only; otherwise `next build` tries to prerender it and needs a live DB.
  await connection();
  return mongoose.connect(process.env.DATABASE_URL!, {
    dbName: "woc27",
    serverSelectionTimeoutMS: 5000,
  });
}
