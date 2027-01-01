import assert from "node:assert/strict";
import { test } from "node:test";
import { dashboardPage } from "../../content/dashboard.ts";
import { events } from "../../content/events.ts";
import {
  barredBy,
  computeTeamStatus,
  isMemberVerified,
  readGithub,
  readHttpUrl,
  resolveTeamStatus,
  shouldKeepMemberVerified,
  hasAbstract,
  validateAbstract,
  validateFinal,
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
  github: `gh-user-${n}`,
});

test("validates DevJam team and rejects 2025 batch members", () => {
  const ok = validateTeamInput(
    {
      event: "devjam",
      name: "Castle Builders",
      stack: { tags: ["web", "nonsense"], tools: "  Next.js,   Supabase " },
      members: [validMember(1, 2026), validMember(2, 2026)],
    },
    leader2026,
  );
  assert.ok("team" in ok, JSON.stringify(ok));
  // Leader email and year come from session, not form input
  assert.equal(ok.team.members[0].collegeEmail, leader2026.email);
  assert.equal(ok.team.members[0].year, 1);
  assert.deepEqual(ok.team.stack, { tags: ["web"], tools: "Next.js, Supabase" });

  const noStack = validateTeamInput({ event: "devjam", name: "X", members: [validMember(1, 2026), validMember(2, 2026)] }, leader2026);
  assert.ok("errors" in noStack);
  assert.equal(noStack.errors.stack, dashboardPage.errors.stackRequired);

  const badLeader = validateTeamInput(
    {
      event: "devjam",
      name: "Seniors",
      members: [validMember(1, 2025), validMember(2, 2026)],
    },
    leader2025,
  );
  assert.ok("errors" in badLeader && badLeader.errors.event);

  const badMate = validateTeamInput(
    {
      event: "devjam",
      name: "Mixed",
      members: [validMember(1, 2026), validMember(2, 2025)],
    },
    leader2026,
  );
  assert.ok("errors" in badMate && badMate.errors["members.1.collegeEmail"]);
});

test("rejects 2024 or invalid teammate emails and duplicate fields", () => {
  const old = validateTeamInput(
    {
      event: "turing",
      name: "Old Batch",
      members: [validMember(1, 2026), { ...validMember(2, 2025), collegeEmail: "x.20244082@mnnit.ac.in" }],
    },
    leader2026,
  );
  assert.ok("errors" in old);
  assert.equal(old.errors["members.1.collegeEmail"], dashboardPage.errors.collegeEmailInvalid);

  const bypassed = validateTeamInput(
    {
      event: "turing",
      name: "Dev Bypass",
      members: [
        { ...validMember(1, 2026), collegeEmail: "ishwar.20244082@mnnit.ac.in" },
        { ...validMember(2, 2025), collegeEmail: "friend@gmail.com" },
      ],
    },
    { name: "Ishwar", email: "ishwar.20244082@mnnit.ac.in", year: 1 },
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
  );
  assert.ok("errors" in dup);
  assert.equal(dup.errors["members.1.phone"], dashboardPage.errors.repeatedPhone);
  assert.equal(dup.errors["members.1.codeforces"], dashboardPage.errors.repeatedHandle);
});

const mca2026 = { name: "Meera Test", email: "meera.2026ca901@mnnit.ac.in", year: 1 as const };
const mcaMember = (n: number) => ({ ...validMember(n), collegeEmail: `m${n}.2026ca90${n}@mnnit.ac.in` });
const errorsFor = (leader: typeof leader2026 | typeof leader2025, event: string, members: object[]) => {
  const result = validateTeamInput({ event, name: "Test Team", stack: { tags: ["web"] }, members }, leader);
  return "errors" in result ? result.errors : {};
};

test("says what keeps a student out of an event", () => {
  const barred = (student: { email: string; year: 1 | 2 }) => Object.fromEntries(events.map((event) => [event.id, barredBy(event, student)]));
  assert.deepEqual(barred(leader2026), { devjam: null, codestart: null, turing: null });
  assert.deepEqual(barred(leader2025), { devjam: "2nd year", codestart: null, turing: null });
  assert.deepEqual(barred(mca2026), { devjam: null, codestart: "MCA", turing: null });
  // A test account of local development has no registration number.
  assert.equal(barred({ email: "friend@gmail.com", year: 1 }).codestart, null);
});

test("CodeStart is for BTech only: the leader and every member", () => {
  const { event, ...rest } = errorsFor(mca2026, "codestart", [validMember(1)]);
  assert.equal(event, "CodeStart is for 1st and 2nd year BTech students, and your account is MCA.");
  assert.deepEqual(rest, {});
  assert.deepEqual(errorsFor(leader2026, "codestart", [validMember(1), validMember(2), mcaMember(3)]), {
    "members.2.collegeEmail": "CodeStart is for 1st and 2nd year BTech students, and this is an MCA student's email.",
  });
});

test("a CodeStart team is from one year", () => {
  const only = (field: string, year: string) => ({ [field]: `Everyone in a CodeStart team must be from the same year, and you are in ${year}.` });
  assert.deepEqual(errorsFor(leader2026, "codestart", [validMember(1), validMember(2, 2025)]), only("members.1.collegeEmail", "1st year"));
  assert.deepEqual(errorsFor(leader2025, "codestart", [validMember(1), validMember(2, 2025), validMember(3)]), only("members.2.collegeEmail", "2nd year"));
  assert.deepEqual(errorsFor(leader2026, "codestart", [validMember(1), validMember(2), validMember(3)]), {});
  assert.deepEqual(errorsFor(leader2025, "codestart", [validMember(1), validMember(2, 2025)]), {});
  assert.deepEqual(errorsFor(leader2025, "codestart", [validMember(1)]), {});
});

test("DevJam takes MCA students, and Turing's Playground takes them and mixed years", () => {
  assert.deepEqual(errorsFor(mca2026, "devjam", [validMember(1), validMember(2)]), {});
  assert.deepEqual(errorsFor(leader2026, "devjam", [validMember(1), mcaMember(2)]), {});
  assert.deepEqual(errorsFor(leader2025, "turing", [validMember(1), validMember(2), mcaMember(3)]), {});
  assert.deepEqual(errorsFor(mca2026, "turing", [validMember(1), validMember(2, 2025)]), {});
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

test("only DevJam teams send an abstract", () => {
  assert.deepEqual((["devjam", "codestart", "turing"] as const).filter(hasAbstract), ["devjam"]);
});

test("the abstract takes one Google Drive link", () => {
  assert.equal(readHttpUrl("javascript:alert(1)"), null);
  const ok = validateAbstract({ driveUrl: "https://drive.google.com/file/d/abc/view" });
  assert.ok("abstract" in ok);
  assert.equal(ok.abstract.driveUrl, "https://drive.google.com/file/d/abc/view");
  assert.ok("abstract" in validateAbstract({ driveUrl: "https://docs.google.com/document/d/abc" }));

  const empty = validateAbstract({ driveUrl: "" });
  assert.ok("errors" in empty);
  assert.equal(empty.errors.driveUrl, dashboardPage.errors.driveUrlRequired);
  const elsewhere = validateAbstract({ driveUrl: "https://drive.google.com.evil.example/x" });
  assert.ok("errors" in elsewhere);
  assert.equal(elsewhere.errors.driveUrl, dashboardPage.errors.driveUrlNotDrive);
});

test("the final submission needs a PPT link and a code link; the deployed link is optional", () => {
  const ppt = "https://canva.com/design/123";
  const minimal = validateFinal({ pptUrl: ppt, repoUrl: "https://github.com/a/b", liveUrl: "" }, "devjam");
  assert.ok("final" in minimal);
  assert.equal(minimal.final.liveUrl, undefined);

  const full = validateFinal({ pptUrl: ppt, repoUrl: "https://www.kaggle.com/code/a/b", liveUrl: "https://myapp.vercel.app" }, "turing");
  assert.ok("final" in full);
  assert.equal(full.final.liveUrl, "https://myapp.vercel.app/");

  const missing = validateFinal({ pptUrl: "", repoUrl: "", liveUrl: "not-a-url" }, "devjam");
  assert.ok("errors" in missing);
  assert.equal(missing.errors.pptUrl, dashboardPage.errors.pptUrlRequired);
  assert.equal(missing.errors.repoUrl, dashboardPage.errors.repoUrlRequired);
  assert.equal(missing.errors.liveUrl, dashboardPage.errors.urlInvalid);

  const kaggleForDevjam = validateFinal({ pptUrl: ppt, repoUrl: "https://kaggle.com/code/a/b" }, "devjam");
  assert.ok("errors" in kaggleForDevjam);
  assert.equal(kaggleForDevjam.errors.repoUrl, dashboardPage.errors.repoUrlDevjam);
  const gitlabForTuring = validateFinal({ pptUrl: ppt, repoUrl: "https://gitlab.com/a/b" }, "turing");
  assert.ok("errors" in gitlabForTuring);
  assert.equal(gitlabForTuring.errors.repoUrl, dashboardPage.errors.repoUrlTuring);
});

test("GitHub usernames for DevJam", () => {
  assert.equal(readGithub(" @Octo-Cat "), "Octo-Cat");
  assert.equal(readGithub("https://github.com/octocat/"), "octocat");
  assert.equal(readGithub("www.github.com/octocat"), "octocat");
  for (const bad of ["", "-octo", "octo-", "oc--to", "octo_cat", "x".repeat(40), "github.com/a/b"]) assert.equal(readGithub(bad), null, bad);

  const team = (members: object[]) =>
    validateTeamInput({ event: "devjam", name: "Gits", stack: { tags: ["web"] }, members }, leader2026);
  const ok = team([validMember(1), { ...validMember(2), github: "https://github.com/Someone" }]);
  assert.ok("team" in ok, JSON.stringify(ok));
  assert.equal(ok.team.members[1].github, "Someone");

  const missing = team([validMember(1), { ...validMember(2), github: "" }]);
  assert.ok("errors" in missing);
  assert.equal(missing.errors["members.1.github"], dashboardPage.errors.github);

  const twin = team([validMember(1), { ...validMember(2), github: "GH-USER-1" }]);
  assert.ok("errors" in twin);
  assert.equal(twin.errors["members.1.github"], dashboardPage.errors.repeatedGithub);

  const codestart = validateTeamInput({ event: "codestart", name: "CF", members: [validMember(1)] }, leader2026);
  assert.ok("team" in codestart && !("github" in codestart.team.members[0]));

  const self = validateMemberSelfUpdate({ personalEmail: "me@example.com", phone: "9876543210", github: "bad_name" }, "m2.20260002@mnnit.ac.in", "devjam");
  assert.ok("errors" in self);
  assert.equal(self.errors.github, dashboardPage.errors.githubForm);

  const prev = { name: "A", personalEmail: "a@x.com", phone: "9876543210", github: "Octo", verified: true };
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, github: "octo" }, "devjam", "confirmed"), true);
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, github: "other" }, "devjam", "confirmed"), false);
});

test("Turing's Playground asks every member for GitHub too", () => {
  const team = (members: object[]) =>
    validateTeamInput({ event: "turing", name: "Bletchley", members }, leader2026);
  const ok = team([validMember(1), { ...validMember(2, 2025), github: "https://github.com/Someone" }]);
  assert.ok("team" in ok, JSON.stringify(ok));
  assert.equal(ok.team.members[1].github, "Someone");

  const missing = team([{ ...validMember(1), github: "" }, validMember(2)]);
  assert.ok("errors" in missing);
  assert.equal(missing.errors["members.0.github"], dashboardPage.errors.github);

  const twin = team([validMember(1), { ...validMember(2), github: "GH-USER-1" }]);
  assert.ok("errors" in twin);
  assert.equal(twin.errors["members.1.github"], dashboardPage.errors.repeatedGithub);

  const self = { personalEmail: "me@example.com", phone: "9876543210" };
  const without = validateMemberSelfUpdate(self, "m2.20260002@mnnit.ac.in", "turing");
  assert.ok("errors" in without && without.errors.github);
  const withLink = validateMemberSelfUpdate({ ...self, github: "github.com/octocat" }, "m2.20260002@mnnit.ac.in", "turing");
  assert.ok("update" in withLink);
  assert.equal(withLink.update.github, "octocat");

  const prev = { name: "A", personalEmail: "a@x.com", phone: "9876543210", github: "Octo", verified: true };
  assert.equal(shouldKeepMemberVerified(prev, { ...prev, github: "other" }, "turing", "confirmed"), false);
});

test("registration asks for no PS: a number sent anyway is left out", () => {
  const result = validateTeamInput({ event: "turing", name: "Bletchley", psNumber: "3", members: [validMember(1), validMember(2, 2025)] }, leader2026);
  assert.ok("team" in result, JSON.stringify(result));
  assert.ok(!("psNumber" in result.team));
});

test("Turing's final submission must name one of the announced problem statements", () => {
  const sent = { pptUrl: "https://docs.google.com/presentation/d/1", repoUrl: "https://github.com/a/b" };
  const send = (psNumber: unknown, event: "turing" | "devjam" = "turing", numbers = [1, 2, 5]) => validateFinal({ ...sent, psNumber }, event, numbers);
  const good = send("2");
  assert.ok("final" in good && good.psNumber === 2);
  assert.ok(!("psNumber" in good.final)); // it belongs to the team
  for (const nothing of ["", undefined, null]) {
    const result = send(nothing);
    assert.ok("errors" in result);
    assert.equal(result.errors.psNumber, dashboardPage.errors.psNumber);
  }
  for (const unknown of ["3", "two", "-1", { $gt: 0 }]) assert.ok("errors" in send(unknown), String(unknown));
  // DevJam has none, and nobody can choose before they are announced
  for (const result of [send("2", "devjam"), send("2", "turing", []), send("", "turing", [])]) assert.ok("final" in result && result.psNumber === undefined);
});
