import { io } from "next/cache";
import { Suspense } from "react";
import Away from "@/components/Away";
import BookBack from "@/components/BookBack";
import Dated from "@/components/Dated";
import SleepingBook from "@/components/SleepingBook";
import { psPage } from "@/content/problems-page";
import { getSchedule } from "@/db/queries/schedule";
import { DEFAULT_SCHEDULE, type Schedule } from "@/lib/teams/dates";
import { fillDates } from "@/lib/teams/words";

const { soon } = psPage;

/** Stands in for the PS book until content/problems.ts has its first problem. */
export default function ComingSoon() {
  return (
    <div className="desk desk-soon">
      <div className="soon">
        <Suspense fallback={<Book schedule={DEFAULT_SCHEDULE} />}>
          <LiveBook />
        </Suspense>
        <div className="soon-words">
          <h1>{soon.title}</h1>
          <p className="soon-story">{soon.story}</p>
          <p>
            <Dated text={soon.text} />
          </p>
          <p>{soon.note}</p>
          <BookBack flat />
        </div>
      </div>
      <div className="desk-candle" />
      <Away />
    </div>
  );
}

const Book = ({ schedule }: { schedule: Schedule }) => <SleepingBook label={soon.book} snore={soon.snore} lines={soon.awake.map((line) => fillDates(line, schedule))} />;

async function LiveBook() {
  await io();
  return <Book schedule={await getSchedule()} />;
}
