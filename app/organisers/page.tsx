import type { Metadata } from "next";
import { Suspense } from "react";
import DatesForm from "@/components/organisers/DatesForm";
import LoginForm from "@/components/organisers/LoginForm";
import Registrations from "@/components/organisers/Registrations";
import { events } from "@/content/events";
import { organisersPage } from "@/content/organisers";
import { listTeams } from "@/db/queries/organisers";
import { getSchedule } from "@/db/queries/schedule";
import { organiserSession } from "@/lib/organisers/access";

// Search engines are told to stay away by a header in next.config.ts.
export const metadata: Metadata = { title: organisersPage.login.title };

export default function OrganisersPage() {
  return (
    <div className="organisers">
      <div className="parchment">
        <Suspense fallback={<p>{organisersPage.loading}</p>}>
          <Gate />
        </Suspense>
      </div>
    </div>
  );
}

async function Gate() {
  const session = await organiserSession();
  if (!session) return <LoginForm text={organisersPage.login} />;

  const [lists, schedule] = await Promise.all([
    Promise.all(events.map(async ({ id, name }) => ({ id, name, teams: await listTeams(id) }))),
    getSchedule(),
  ]);
  return (
    <>
      <Registrations text={organisersPage} events={lists} msLeft={session.expires - Date.now()} />
      <DatesForm text={organisersPage.dates} schedule={schedule} />
    </>
  );
}
