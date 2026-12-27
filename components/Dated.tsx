import { io } from "next/cache";
import { Suspense } from "react";
import { getSchedule } from "@/db/queries/schedule";
import { DEFAULT_SCHEDULE } from "@/lib/teams/dates";
import { fillDates } from "@/lib/teams/words";

/** A text from content/ with the dates that organisers set on /organisers. The page itself stays static: it has the default dates until these arrive. */
export default function Dated({ text }: { text: string }) {
  const usual = fillDates(text, DEFAULT_SCHEDULE);
  if (usual === text) return text;
  return (
    <Suspense fallback={usual}>
      <Live text={text} />
    </Suspense>
  );
}

async function Live({ text }: { text: string }) {
  await io();
  return fillDates(text, await getSchedule());
}
