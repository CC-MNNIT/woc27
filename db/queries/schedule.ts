import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { connectDB } from "@/db";
import { Schedule as ScheduleModel } from "@/db/models/schedule";
import { DEFAULT_SCHEDULE, SCHEDULE_KEYS, type Schedule, scheduleFrom } from "@/lib/teams/dates";

export const SCHEDULE_TAG = "schedule";

async function readSchedule(): Promise<Schedule> {
  "use cache";
  cacheTag(SCHEDULE_TAG);
  cacheLife("minutes");
  await connectDB();
  const saved = await ScheduleModel.findById("schedule").lean();
  if (!saved) return DEFAULT_SCHEDULE;
  return scheduleFrom(saved);
}

/** The portal dates. Public and the same for everyone, so cached; saving them on /organisers refreshes it. Many places on a page ask for it, and `cache` makes that one read. */
export const getSchedule = cache(async (): Promise<Schedule> => {
  try {
    return await readSchedule();
  } catch (error) {
    // Better the default dates than a broken page.
    console.error("Could not read the schedule:", error instanceof Error ? error.name : "unknown error");
    return DEFAULT_SCHEDULE;
  }
});

export async function saveSchedule(schedule: Schedule): Promise<void> {
  await connectDB();
  const dates = Object.fromEntries(SCHEDULE_KEYS.map((key) => [key, new Date(schedule[key])]));
  await ScheduleModel.updateOne({ _id: "schedule" }, { $set: dates }, { upsert: true });
}
