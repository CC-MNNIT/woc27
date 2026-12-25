import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/db";
import { Team } from "@/db/models/team";

/** How many teams have registered, over all events. Lights the castle windows. */
export async function getTeamCount() {
  "use cache";
  cacheTag("teams");
  cacheLife("minutes");
  await connectDB();
  return Team.countDocuments();
}
