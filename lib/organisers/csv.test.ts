import assert from "node:assert/strict";
import { test } from "node:test";
import type { Team } from "@/db/models/team";
import { csvCell, csvFile, csvPhone } from "./csv.ts";
import { headingsOf, indiaTime, PHONE_COLUMN, teamRows } from "./rows.ts";

const member = {
  name: "Asha Verma",
  collegeEmail: "asha.20260001@mnnit.ac.in",
  personalEmail: "asha@example.com",
  phone: "9876543210",
  year: 1,
};

const team = {
  event: "turing",
  teamId: "TP-001",
  name: "Night Owls",
  nameKey: "night owls",
  psNumber: 3,
  members: [member, { ...member, name: "Ravi Nair", codeforces: "ravi_n" }],
  createdAt: new Date("2027-01-07T18:30:05Z"),
} as Team;

const turing = { id: "turing", name: "Turing's Playground" } as const;
const devjam = { id: "devjam", name: "DevJam" } as const;

test("cells that could run as formulas are held back", () => {
  for (const start of ["=", "+", "-", "@", "\t", "\r", "\n", "＝"]) {
    assert.equal(csvCell(`${start}1+1`), `"'${start}1+1"`);
  }
  assert.equal(csvCell('=HYPERLINK("http://x","y")'), `"'=HYPERLINK(""http://x"",""y"")"`);
  assert.equal(csvCell("a=1"), '"a=1"');
});

test("commas, quotes and new lines stay inside their cell", () => {
  assert.equal(csvCell('a,"b"\nc'), '"a,""b""\nc"');
  assert.equal(csvCell(3), '"3"');
});

test("phone numbers are written so that Excel keeps them as text", () => {
  assert.equal(csvPhone("9876543210"), "98765 43210");
  assert.equal(csvPhone("+919876543210"), "+919876543210");
});

test("times are in India time, also across midnight", () => {
  assert.equal(indiaTime(new Date("2027-01-07T18:30:05Z")), "2027-01-08 00:00:05");
});

test("one row per member, with the leader marked", () => {
  const rows = teamRows([team], turing);
  assert.equal(rows[0][PHONE_COLUMN], "9876543210");
  assert.deepEqual(rows, [
    ["TP-001", "Night Owls", "Turing's Playground", "confirmed", "Yes", "Asha Verma", member.collegeEmail, member.personalEmail, "9876543210", 1, "Yes", "", "", 3, "", "", "", "", "", "2027-01-08 00:00:05"],
    ["TP-001", "Night Owls", "Turing's Playground", "confirmed", "No", "Ravi Nair", member.collegeEmail, member.personalEmail, "9876543210", 1, "Yes", "ravi_n", "", 3, "", "", "", "", "", "2027-01-08 00:00:05"],
  ]);
  assert.ok(rows.every((row) => row.length === headingsOf("turing").length));
});

test("the download has the full link to each GitHub profile", () => {
  const [row] = teamRows([{ ...team, members: [{ ...member, github: "asha-v" }] } as Team], turing);
  assert.equal(row[headingsOf("turing").indexOf("GitHub profile")], "https://github.com/asha-v");
});

test("only DevJam's file has the abstract, also when a Turing team sent one before", () => {
  const sent = { driveUrl: "https://drive.google.com/file/d/abc", submittedAt: new Date(), updatedAt: new Date() };
  const old = { ...team, abstract: sent } as Team;
  assert.ok(!headingsOf("turing").some((name) => /abstract/i.test(name)));
  assert.ok(!csvFile(teamRows([old], turing), headingsOf("turing")).includes("drive.google.com"));
  const at = headingsOf("devjam").findIndex((name) => /abstract/i.test(name));
  assert.equal(teamRows([{ ...old, event: "devjam" } as Team], devjam)[0][at], sent.driveUrl);
});

test("characters that break an Excel file are removed", () => {
  const [row] = teamRows([{ ...team, name: "a\u0000\u0001b\ud800" }], turing);
  assert.equal(row[1], "ab\ufffd");
});

test("the file starts with the UTF-8 mark and keeps names in any script", () => {
  const file = csvFile(teamRows([{ ...team, name: "रात के उल्लू" }], turing), headingsOf("turing"));
  assert.ok(file.startsWith('\ufeff"Team ID",'));
  assert.ok(file.includes('"रात के उल्लू"'));
  assert.equal(file.split("\r\n").length, 4);
});
