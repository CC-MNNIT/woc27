import assert from "node:assert/strict";
import { test } from "node:test";
import { dashboardPage } from "../../content/dashboard.ts";
import {
  computeTeamStatus,
  isMemberVerified,
  readHttpUrl,
  resolveTeamStatus,
  shouldKeepMemberVerified,
  validateAbstract,
  validateMemberSelfUpdate,
  validateTeamInput,
} from "./rules.ts";

const leader2026 = { name: "Riya Sharma", email: "riya.20260001@mnnit.ac.in", year: 1 as const };
const leader2025 = { name: "Ishwar K", email: "ishwar.20254082@mnnit.ac.in", year: 2 as const };

const validMember = (n: number, batch: 2025 | 2026 = 2026) => ({
  name: `Member ${n}`,
  collegeEmail: `m${n}.${batch}000${n}@mnnit.ac.in`,
  personalEmail: `m${n}@example.com`,
  phone: `987654321${n}`,
  codeforces: `cf_user_${n}`,
});

test("validates DevJam team and rejects 2025 batch members", () => {
  const ok = validateTeamInput(
    {
      event: "devjam",
      name: "Castle Builders",
      members: [validMember(1, 2026), validMember(2, 2026)],
    },
    leader2026,
    [1, 2, 3],
  );
  assert.ok("team" in ok, JSON.stringify(ok));
  // Leader email and year come from session, not form input
  assert.equal(ok.team.members[0].collegeEmail, leader2026.email);
  assert.equal(ok.team.members[0].year, 1);

  const badLeader = validateTeamInput(
    {
      event: "devjam",
      name: "Seniors",
      members: [validMember(1, 2025), validMember(2, 2026)],
    },
    leader2025,
    [1, 2, 3],
  );
  assert.ok("errors" in badLeader && badLeader.errors.event);

  const badMate = validateTeamInput(
    {
      event: "devjam",
      name: "Mixed",
      members: [validMember(1, 2026), validMember(2, 2025)],
    },
    leader2026,
    [1, 2, 3],
  );
  assert.ok("errors" in badMate && badMate.errors["members.1.collegeEmail"]);
});

test("rejects 2024 or invalid teammate emails and duplicate fields", () => {
  const old = validateTeamInput(
    {
      event: "turing",
      name: "Old Batch",
      psNumber: "1",
      members: [validMember(1, 2026), { ...validMember(2, 2025), collegeEmail: "x.20244082@mnnit.ac.in" }],
    },
    leader2026,
    [1, 2, 3],
  );
  assert.ok("errors" in old);
  assert.equal(old.errors["members.1.collegeEmail"], dashboardPage.errors.collegeEmailInvalid);

  const bypassed = validateTeamInput(
    {
      event: "turing",
      name: "Dev Bypass",
      psNumber: "1",
      members: [
        { ...validMember(1, 2026), collegeEmail: "ishwar.20244082@mnnit.ac.in" },
        { ...validMember(2, 2025), collegeEmail: "friend@gmail.com" },
      ],
    },
    { name: "Ishwar", email: "ishwar.20244082@mnnit.ac.in", year: 1 },
    [1, 2, 3],
    { devBypass: true },
  );
  assert.ok("team" in bypassed, JSON.stringify(bypassed));
  assert.equal(bypassed.team.members[1].collegeEmail, "friend@gmail.com");

  const dup = validateTeamInput(
    {
      event: "codestart",
      name: "Twins",
      members: [
        validMember(1, 2026),
        { ...validMember(2, 2026), phone: validMember(1, 2026).phone, codeforces: "CF_USER_1" },
      ],
    },
    leader2026,
    [1, 2, 3],
  );
  assert.ok("errors" in dup);
  assert.equal(dup.errors["members.1.phone"], dashboardPage.errors.repeatedPhone);
  assert.equal(dup.errors["members.1.codeforces"], dashboardPage.errors.repeatedHandle);
});

test("computes team status based on verification", () => {
  assert.equal(computeTeamStatus([{ verified: true }]), "confirmed");
  assert.equal(computeTeamStatus([{ verified: true }, { verified: false }]), "pending");
  assert.equal(computeTeamStatus([{ verified: true }, { verified: true }]), "confirmed");
});

test("treats legacy teams without status or verified flags as confirmed consistently", () => {
  const legacyTeam = { members: [{}, {}] };
  assert.equal(isMemberVerified({}, undefined), true);
  assert.equal(isMemberVerified({ declined: true }, undefined), false);
  assert.equal(resolveTeamStatus(legacyTeam), "confirmed");
  assert.equal(isMemberVerified({}, "pending"), false);
  assert.equal(resolveTeamStatus({ status: "pending", members: [{ verified: true }, {}] }), "pending");
});

test("resets teammate verification if leader changes any verified member detail", () => {
  const prev = {
    name: "Riya Sharma",
    personalEmail: "riya@example.com",
    phone: "9876543210",
    codeforces: "riya_cf",
    verified: true,
    declined: false,
  };
  assert.equal(shouldKeepMemberVerified(prev, prev, "codestart", "confirmed"), true);
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, name: "Riya S" }, "codestart", "confirmed"), false);
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, personalEmail: "other@example.com" }, "codestart", "confirmed"), false);
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, phone: "9876543211" }, "codestart", "confirmed"), false);
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, codeforces: "new_cf" }, "codestart", "confirmed"), false);
  // Legacy verified member with unchanged details stays verified when editing
  const legacyPrev = { name: "Riya Sharma", personalEmail: "riya@example.com", phone: "9876543210" };
  assert.equal(shouldKeepMemberVerified(legacyPrev, legacyPrev, "devjam", undefined), true);
  assert.equal(shouldKeepMemberVerified(legacyPrev, { ...legacyPrev, phone: "9876543211" }, "devjam", undefined), false);
  // Declined member always resets to pending
  assert.equal(shouldKeepMemberVerified({ ...prev, declined: true }, prev, "codestart", "pending"), false);
});

test("validates member self-update during verification", () => {
  const ok = validateMemberSelfUpdate(
    { personalEmail: "me@example.com", phone: "+91 98765 43210", codeforces: "my_handle" },
    "m2.20260002@mnnit.ac.in",
    "codestart",
  );
  assert.ok("update" in ok);
  assert.equal(ok.update.phone, "9876543210");
  assert.equal(ok.update.codeforces, "my_handle");

  const bad = validateMemberSelfUpdate(
    { personalEmail: "m2.20260002@mnnit.ac.in", phone: "123", codeforces: "x" },
    "m2.20260002@mnnit.ac.in",
    "codestart",
  );
  assert.ok("errors" in bad);
  assert.equal(bad.errors.personalEmail, dashboardPage.errors.personalEmailSame);
  assert.equal(bad.errors.phone, dashboardPage.errors.phoneForm);
  assert.equal(bad.errors.codeforces, dashboardPage.errors.codeforcesForm);
});

test("validates abstract submission URLs and optional fields", () => {
  assert.equal(readHttpUrl("javascript:alert(1)"), null);
  assert.equal(readHttpUrl("https://docs.google.com/presentation/d/abc"), "https://docs.google.com/presentation/d/abc");

  const minimal = validateAbstract({ pptUrl: "https://docs.google.com/presentation/d/abc", liveUrl: "", summary: "" });
  assert.ok("abstract" in minimal);
  assert.equal(minimal.abstract.liveUrl, undefined);

  const full = validateAbstract({
    pptUrl: "https://canva.com/design/123",
    liveUrl: "https://myapp.vercel.app",
    summary: "An AI tool for campus clubs.",
  });
  assert.ok("abstract" in full);
  assert.equal(full.abstract.liveUrl, "https://myapp.vercel.app/");

  const missing = validateAbstract({ pptUrl: "", liveUrl: "not-a-url", summary: "x".repeat(1001) });
  assert.ok("errors" in missing);
  assert.equal(missing.errors.pptUrl, dashboardPage.errors.pptUrlRequired);
  assert.equal(missing.errors.liveUrl, dashboardPage.errors.urlInvalid);
  assert.equal(missing.errors.summary, dashboardPage.errors.summaryTooLong);
});
