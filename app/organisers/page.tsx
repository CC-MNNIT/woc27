import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/organisers/LoginForm";
import Registrations from "@/components/organisers/Registrations";
import { events } from "@/content/events";
import { dashboardPage } from "@/content/dashboard";
import { organisersPage } from "@/content/organisers";
import { listAdmins } from "@/db/queries/admins";
import { listMentors } from "@/db/queries/mentors";
import { listTeams } from "@/db/queries/organisers";
import { getSchedule } from "@/db/queries/schedule";
import { organiserSession } from "@/lib/organisers/access";

// Search engines are told to stay away by a header in next.config.ts.
export const metadata: Metadata = { title: organisersPage.login.title };

type SearchParams = Promise<{ error?: string | string[] }>;

export default function OrganisersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="organisers">
      <div className="parchment">
        <Suspense fallback={<p>{organisersPage.loading}</p>}>
          <Gate searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Gate({ searchParams }: { searchParams: SearchParams }) {
  const session = await organiserSession();
  if (!session) {
    const { error } = await searchParams;
    return <LoginForm text={organisersPage.login} error={Array.isArray(error) ? error[0] : error} />;
  }

  const [lists, mentors, schedule, admins] = await Promise.all([
    Promise.all(events.map(async ({ id, name }) => ({ id, name, teams: await listTeams(id) }))),
    listMentors(),
    getSchedule(),
    listAdmins(),
  ]);
  return (
    <Registrations
      text={organisersPage}
      events={lists}
      mentors={mentors}
      schedule={schedule}
      admins={admins}
      stackNames={dashboardPage.stackTags}
      msLeft={session.expires - Date.now()}
    />
  );
}
