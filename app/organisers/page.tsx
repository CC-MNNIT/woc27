import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/organisers/LoginForm";
import Registrations from "@/components/organisers/Registrations";
import { events } from "@/content/events";
import { organisersPage } from "@/content/organisers";
import { listTeams } from "@/db/queries/organisers";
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

  const lists = await Promise.all(
    events.map(async ({ id, name }) => ({ id, name, teams: await listTeams(id) })),
  );
  return <Registrations text={organisersPage} events={lists} msLeft={session.expires - Date.now()} />;
}
