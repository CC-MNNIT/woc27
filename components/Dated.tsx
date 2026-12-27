import { io } from "next/cache";
import { Suspense } from "react";
import { getSchedule } from "@/db/queries/schedule";
import { DEFAULT_SCHEDULE } from "@/lib/teams/dates";
import { fillDates, rowsOn } from "@/lib/teams/words";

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

type Rows = { when: string; what: string }[];

/** An event's dates for a <dl>, in order. */
export function DatedRows({ rows }: { rows: Rows }) {
  return (
    <Suspense fallback={<List rows={rowsOn(rows, DEFAULT_SCHEDULE)} />}>
      <LiveRows rows={rows} />
    </Suspense>
  );
}

async function LiveRows({ rows }: { rows: Rows }) {
  await io();
  return <List rows={rowsOn(rows, await getSchedule())} />;
}

const List = ({ rows }: { rows: Rows }) =>
  rows.map(({ when, what }) => (
    <div key={what}>
      <dt>{when}</dt>
      <dd>{what}</dd>
    </div>
  ));
