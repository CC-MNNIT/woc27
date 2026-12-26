import { io } from "next/cache";
import { Suspense } from "react";
import ShutBook from "@/components/register/ShutBook";
import { registerSection } from "@/content/registration";
import { pretendTime } from "@/lib/registration/dates";
import { teamEditDeadline } from "@/lib/teams/dates";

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
  return (
    <ShutBook
      redirectTo="/dashboard"
      pretendNow={pretendTime(process.env)}
      closesAt={teamEditDeadline()}
    />
  );
}
