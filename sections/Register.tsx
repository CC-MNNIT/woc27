import { io } from "next/cache";
import { Suspense } from "react";
import ShutBook from "@/components/register/ShutBook";
import { registerSection } from "@/content/registration";
import { pretendTime } from "@/lib/registration/dates";
import { getSchedule } from "@/db/queries/schedule";

export default function Register() {
  return (
    <section id="register" className="place" tabIndex={-1} aria-label={registerSection.title}>
      <Suspense fallback={<ShutBook phase={null} redirectTo="/dashboard" />}>
        <LiveShutBook />
      </Suspense>
    </section>
  );
}

async function LiveShutBook() {
  await io();
  const { opensAt, closesAt } = await getSchedule();
  return (
    <ShutBook
      redirectTo="/dashboard"
      pretendNow={pretendTime(process.env)}
      opensAt={opensAt}
      closesAt={closesAt}
    />
  );
}
