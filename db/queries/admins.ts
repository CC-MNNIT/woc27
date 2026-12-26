import "server-only";
import { connectDB } from "@/db";
import { Admin } from "@/db/models/admin";
import { organiserSession } from "@/lib/organisers/access";

/** Whether this Google email may open /organisers. Used by the sign-in callback, before any organiser session exists. */
export async function isAdmin(email: string): Promise<boolean> {
  await connectDB();
  return Boolean(await Admin.exists({ _id: email.trim().toLowerCase() }));
}

async function organisersOnly() {
  if (!(await organiserSession())) throw new Error("Not logged in as an organiser");
  await connectDB();
}

export async function listAdmins(): Promise<string[]> {
  await organisersOnly();
  // Sorted here: Cosmos refuses a sort on createdAt without an index.
  const admins = await Admin.find().lean();
  return admins.sort((a, b) => +a.createdAt - +b.createdAt).map((a) => a._id);
}

export async function addAdmin(email: string) {
  await organisersOnly();
  await Admin.updateOne({ _id: email }, { $setOnInsert: { _id: email } }, { upsert: true });
}

export async function removeAdmin(email: string) {
  await organisersOnly();
  await Admin.deleteOne({ _id: email });
}
