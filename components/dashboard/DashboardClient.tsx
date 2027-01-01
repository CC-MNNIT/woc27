"use client";

import Link from "next/link";
import { useState } from "react";
import { deleteTeamAction, logoutAction } from "@/app/actions/dashboard";
import { dashboardPage } from "@/content/dashboard";
import { events } from "@/content/events";
import type { EventId } from "@/content/types";
import type { TeamDTO } from "@/db/teams";
import { abstractPhase, abstractWindow, finalPhase, finalWindow, formatIndiaDateTime, type Schedule, teamPhase } from "@/lib/teams/dates";
import { barredBy, fill, hasAbstract, isProjectEvent } from "@/lib/teams/rules";
import { fillDates } from "@/lib/teams/words";
import InviteCard from "./InviteCard";
import { tip } from "./tip";
import SubmissionForm from "./SubmissionForm";
import TeamForm, { type ProblemOption } from "./TeamForm";

type Props = {
  user: { name: string; email: string; regNo: string; year: 1 | 2 };
  initialTeams: TeamDTO[];
  problems: ProblemOption[];
  schedule: Schedule;
  now: number;
  devBypass?: boolean;
  isAdmin?: boolean;
};

export default function DashboardClient({
  user,
  initialTeams,
  problems,
  schedule,
  now,
  devBypass = false,
  isAdmin = false,
}: Props) {
  const phase = teamPhase(now, schedule);
  const canEdit = phase === "open";
  const { opensAt, closesAt: editDeadline } = schedule;
  const windowFor = (kind: "abstract" | "final", event: EventId) =>
    kind === "abstract"
      ? { phase: abstractPhase(now, schedule), ...abstractWindow(schedule) }
      : { phase: finalPhase(now, schedule, event), ...finalWindow(schedule, event) };
  const projectEvents = events.filter((event) => isProjectEvent(event.id) && !barredBy(event, user));
  const windowLines = [
    ...projectEvents.filter((event) => hasAbstract(event.id)).map((event) => ({ kind: "abstract" as const, event })),
    ...projectEvents.map((event) => ({ kind: "final" as const, event })),
  ];
  const [teams, setTeams] = useState<TeamDTO[]>(initialTeams);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const normalizedEmail = user.email.toLowerCase();

  const pendingInvites = teams.flatMap((team) => {
    const mine = team.members.find((m) => m.collegeEmail.toLowerCase() === normalizedEmail);
    if (!mine || mine.verified || mine.declined || team.leaderEmail === normalizedEmail) return [];
    return [{ team, member: mine }];
  });

  // Active events where user has not declined their slot
  const joinedEvents: EventId[] = teams
    .filter((team) => {
      const mine = team.members.find((m) => m.collegeEmail.toLowerCase() === normalizedEmail);
      return mine && !mine.declined;
    })
    .map((team) => team.event);

  const eligibleRemaining = events.filter(
    (event) => !barredBy(event, user) && !joinedEvents.includes(event.id),
  );

  function upsertTeam(updated: TeamDTO, message: string) {
    setTeams((prev) => {
      const exists = prev.some((t) => t.teamId === updated.teamId);
      // Saving a team doesn't send the mentor back, so keep the one already shown.
      return exists
        ? prev.map((t) => (t.teamId === updated.teamId ? { ...updated, mentor: updated.mentor ?? t.mentor } : t))
        : [updated, ...prev];
    });
    setEditingId(null);
    setShowCreate(false);
    setError(null);
    setNotice(message);
  }

  function dropTeam(teamId: string, message: string) {
    setTeams((prev) => prev.filter((t) => t.teamId !== teamId));
    setError(null);
    setNotice(message);
  }

  async function handleDelete(team: TeamDTO) {
    const eventName = dashboardPage.eventNames[team.event];
    if (!window.confirm(fill(dashboardPage.teams.deleteConfirm, { name: team.name, teamId: team.teamId, event: eventName }))) {
      return;
    }
    setDeletingId(team.teamId);
    setError(null);
    setNotice(null);
    try {
      const result = await deleteTeamAction(team.teamId);
      if ("errors" in result) {
        setError(result.errors.form ?? dashboardPage.errors.busy);
      } else {
        dropTeam(team.teamId, dashboardPage.notices.teamDeleted);
      }
    } catch {
      setError(dashboardPage.errors.busy);
    } finally {
      setDeletingId(null);
    }
  }

  const headerText = dashboardPage.header;
  const scheduleText = dashboardPage.schedule;
  const psSoon = fillDates(dashboardPage.create.psSoon, schedule);
  const tips = dashboardPage.tips;
  const teamText = dashboardPage.teams;

  return (
    <>
      <header className="dash-top">
        <div>
          <p className="dash-eyebrow">{dashboardPage.eyebrow}</p>
          <h1>{dashboardPage.title}</h1>
        </div>

        <div className="dash-user">
          <div className="dash-user-info">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span>
              {headerText.regNo} {user.regNo} · {headerText.year[user.year]}
            </span>
          </div>
          {isAdmin && (
            // Straight to the admin Google sign-in, so admins skip the organiser login form.
            // oxlint-disable-next-line nextjs/no-html-link-for-pages
            <a href="/api/auth/google?next=/organisers" className="dash-btn-plain">
              <span {...tip(tips.organisers)}>{headerText.organisers}</span>
            </a>
          )}
          <form action={logoutAction}>
            <button type="submit" className="dash-btn-plain">
              <span {...tip(tips.logOut)}>{headerText.logOut}</span>
            </button>
          </form>
        </div>
      </header>

      <div className="dash-schedule">
        <span>
          {phase === "before"
            ? fill(scheduleText.editBefore, { date: formatIndiaDateTime(opensAt) })
            : fill(canEdit ? scheduleText.editOpen : scheduleText.editClosed, {
                date: formatIndiaDateTime(editDeadline),
              })}
        </span>
        {windowLines.map(({ kind, event }) => {
          const w = windowFor(kind, event.id);
          const key = `${kind}${w.phase === "before" ? "Before" : w.phase === "open" ? "Open" : "Closed"}` as const;
          return (
            <span key={`${kind}-${event.id}`}>
              {fill(scheduleText[key], { event: event.name, date: formatIndiaDateTime(w.phase === "before" ? w.opens : w.closes) })}
            </span>
          );
        })}
      </div>

      {notice && (
        <output className="dash-notice">
          {notice}
        </output>
      )}
      {error && (
        <div className="dash-error-banner" role="alert">
          {error}
        </div>
      )}

      {pendingInvites.length > 0 && (
        <section className="dash-section">
          <h2 {...tip(tips.invites)}>{dashboardPage.invites.heading}</h2>
          <p>{dashboardPage.invites.intro}</p>
          <div className="dash-cards">
            {pendingInvites.map(({ team, member }) => (
              <InviteCard key={team.teamId} team={team} member={member} canEdit={canEdit} onUpdated={upsertTeam} onDeclined={() => dropTeam(team.teamId, dashboardPage.notices.declined)} />
            ))}
          </div>
        </section>
      )}

      <section className="dash-section">
        <h2 {...tip(tips.houses)}>{teamText.heading}</h2>
        {teams.length === 0 ? (
          <p>{teamText.empty}</p>
        ) : (
          <div className="dash-cards">
            {teams.map((team) => {
              const isLeader = team.leaderEmail === normalizedEmail;
              const eventName = dashboardPage.eventNames[team.event];
              const hasDeclined = team.members.some((m) => m.declined);
              const isEditing = editingId === team.teamId;

              return (
                <article key={team.teamId} className="dash-card">
                  <div className="dash-card-head">
                    <div>
                      <h3 className="dash-card-title">
                        <span className="dash-team-id">{team.teamId}</span>
                        {team.name}
                      </h3>
                      <p className="dash-field-hint">
                        {eventName}
                        {team.psNumber != null && (
                          <>
                            {" "}
                            · {teamText.psLabel}:{" "}
                            <Link href={`/ps/${team.psNumber}`}>
                              {fill(teamText.psValue, { number: String(team.psNumber).padStart(2, "0") })}
                            </Link>
                          </>
                        )}
                        {team.stack && <> · {team.stack.tags.map((tag) => dashboardPage.stackTags[tag]).join(", ")}</>}
                      </p>
                    </div>
                    <div className="dash-badges">
                      <span className="dash-badge dash-badge-role" {...tip(isLeader ? tips.leader : tips.member)}>
                        {isLeader ? teamText.leaderBadge : teamText.memberBadge}
                      </span>
                      <span className={`dash-badge dash-badge-${team.status}`} {...tip(tips[team.status])}>
                        {teamText.status[team.status]}
                      </span>
                    </div>
                  </div>

                  <p className="dash-hint-box">
                    {hasDeclined
                      ? teamText.declinedHint
                      : team.status === "confirmed"
                        ? teamText.confirmedHint
                        : teamText.pendingHint}
                  </p>

                  {team.mentor && (
                    <p className="dash-mentor">
                      <span>{dashboardPage.mentor.heading}</span>
                      <b>{team.mentor.name}</b>
                      <a href={`https://wa.me/91${team.mentor.phone}`} target="_blank" rel="noopener noreferrer">
                        {fill(dashboardPage.mentor.whatsapp, { phone: team.mentor.phone })}
                      </a>
                    </p>
                  )}

                  {isEditing ? (
                    <TeamForm
                      mode="edit"
                      user={user}
                      problems={problems}
                      psSoon={psSoon}
                      joinedEvents={joinedEvents}
                      initialTeam={team}
                      devBypass={devBypass}
                      onSaved={(updated) => upsertTeam(updated, dashboardPage.notices.teamUpdated)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <>
                      <div className="dash-member-list">
                        {team.members.map((member) => {
                          const memberIsLeader = member.collegeEmail.toLowerCase() === team.leaderEmail;
                          const stateKey = member.declined
                            ? "declined"
                            : member.verified
                              ? "verified"
                              : "pending";

                          return (
                            <div key={member.collegeEmail} className="dash-member-row">
                              <div>
                                <strong>
                                  {member.name}
                                  {memberIsLeader ? ` (${teamText.leaderBadge})` : ""}
                                </strong>
                                <div className="dash-member-meta">
                                  <span>{member.collegeEmail}</span>
                                  <span>{member.personalEmail}</span>
                                  <span>{member.phone}</span>
                                  <span>{headerText.year[member.year]}</span>
                                  {member.codeforces && (
                                    <span>
                                      {teamText.codeforcesLabel}: {member.codeforces}
                                    </span>
                                  )}
                                  {member.github && (
                                    <span>
                                      {teamText.githubLabel}: {member.github}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <span
                                className={`dash-badge dash-badge-${
                                  stateKey === "verified" ? "confirmed" : stateKey
                                }`}
                                {...tip(
                                  tips[stateKey === "verified" ? "memberVerified" : stateKey === "declined" ? "memberDeclined" : "memberPending"],
                                )}
                              >
                                {teamText.memberStatus[stateKey]}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {isLeader && (
                        <div className="dash-card-actions">
                          {canEdit ? (
                            <>
                              <button
                                type="button"
                                className="dash-btn-plain"
                                onClick={() => setEditingId(team.teamId)}
                              >
                                <span {...tip(tips.edit)}>{teamText.editButton}</span>
                              </button>
                              <button
                                type="button"
                                className="dash-btn-plain dash-btn-danger"
                                onClick={() => handleDelete(team)}
                                disabled={deletingId === team.teamId}
                              >
                                <span {...tip(tips.disband)}>
                                  {deletingId === team.teamId ? teamText.deleting : teamText.deleteButton}
                                </span>
                              </button>
                            </>
                          ) : (
                            <span className="dash-field-hint">{teamText.noEditAfterDeadline}</span>
                          )}
                        </div>
                      )}

                      {isProjectEvent(team.event) && (
                        <>
                          {(["abstract", "final"] as const).filter((kind) => kind === "final" || hasAbstract(team.event)).map((kind) => (
                            <SubmissionForm
                              key={kind}
                              kind={kind}
                              team={team}
                              isLeader={isLeader}
                              {...windowFor(kind, team.event)}
                              onSaved={(updated) =>
                                upsertTeam(updated, dashboardPage.notices[kind === "abstract" ? "abstractSaved" : "finalSaved"])
                              }
                            />
                          ))}
                        </>
                      )}
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="dash-section">
        <h2 {...tip(tips.found)}>{dashboardPage.create.heading}</h2>
        <p>{dashboardPage.create.intro}</p>

        {!canEdit && (
          <p className="dash-field-hint">
            {phase === "before"
              ? fill(dashboardPage.create.beforeOpen, { date: formatIndiaDateTime(opensAt) })
              : dashboardPage.create.closed}
          </p>
        )}
        {canEdit && eligibleRemaining.length === 0 && (
          <p className="dash-field-hint">{dashboardPage.create.allJoined}</p>
        )}
        {canEdit && eligibleRemaining.length > 0 && !showCreate && (
          <button type="button" className="button" onClick={() => setShowCreate(true)}>
            <span {...tip(tips.found)}>{dashboardPage.create.openButton}</span>
          </button>
        )}
        {canEdit && eligibleRemaining.length > 0 && showCreate && (
          <div className="dash-card">
            <TeamForm
              mode="create"
              user={user}
              problems={problems}
              psSoon={psSoon}
              joinedEvents={joinedEvents}
              devBypass={devBypass}
              onSaved={(created) => upsertTeam(created, dashboardPage.notices.teamCreated)}
              onCancel={() => setShowCreate(false)}
            />
          </div>
        )}
      </section>
    </>
  );
}
