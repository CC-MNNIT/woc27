import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardClient from "@/components/dashboard/DashboardClient";
import LoginCard from "@/components/dashboard/LoginCard";
import { dashboardPage } from "@/content/dashboard";
import { problems } from "@/content/problems";
import { connectDB } from "@/db";
import { getTeamsForUser } from "@/db/teams";
import { isDevEmailBypassEnabled } from "@/lib/auth/email";
import { getSession, isAuthConfigured } from "@/lib/auth/session";
import { getSchedule } from "@/db/queries/schedule";
import { isAdmin } from "@/db/queries/admins";
import { currentTime } from "@/lib/teams/dates";

export const metadata: Metadata = {
  title: dashboardPage.meta.title,
  description: dashboardPage.meta.description,
};

type SearchParams = Promise<{ error?: string | string[] }>;

export default function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="dashboard-shell">
      <div className="dashboard-paper">
        <Suspense fallback={<p>{dashboardPage.loading}</p>}>
          <DashboardGate searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function DashboardGate({ searchParams }: { searchParams: SearchParams }) {
  const session = await getSession();
  const params = await searchParams;
  const errorCode = Array.isArray(params.error) ? params.error[0] : params.error;

  if (!session) {
    return <LoginCard configured={isAuthConfigured()} errorCode={errorCode} />;
  }

  await connectDB();
  const [teams, schedule, admin] = await Promise.all([
    getTeamsForUser(session.email),
    getSchedule(),
    isAdmin(session.email).catch(() => false),
  ]);

  return (
    <DashboardClient
      user={{ name: session.name, email: session.email, regNo: session.regNo, year: session.year }}
      initialTeams={teams}
      problems={problems.map(({ number, title }) => ({ number, title }))}
      schedule={schedule}
      now={currentTime()}
      devBypass={isDevEmailBypassEnabled()}
      isAdmin={admin}
    />
  );
}
