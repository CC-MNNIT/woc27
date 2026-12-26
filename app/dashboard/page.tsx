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
import {
  abstractSubmissionStart,
  canSubmitAbstract,
  currentTime,
  OPENS_AT,
  teamEditDeadline,
  teamPhase,
} from "@/lib/teams/dates";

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
  const teams = await getTeamsForUser(session.email);
  const now = currentTime();
  const phase = teamPhase(now);
  const editDeadline = teamEditDeadline();
  const abstractStart = abstractSubmissionStart();

  return (
    <DashboardClient
      user={{ name: session.name, email: session.email, regNo: session.regNo, year: session.year }}
      initialTeams={teams}
      problems={problems.map(({ number, title }) => ({ number, title }))}
      phase={phase}
      opensAt={OPENS_AT}
      editDeadline={editDeadline}
      canEdit={phase === "open"}
      abstractStart={abstractStart}
      canSubmitAbstract={canSubmitAbstract(now)}
      devBypass={isDevEmailBypassEnabled()}
    />
  );
}
