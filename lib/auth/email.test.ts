import assert from "node:assert/strict";
import { test } from "node:test";
import { devTestYear, isDevEmailBypassEnabled, normalizeMnnitEmail, parseCollegeEmail } from "./email.ts";

test("accepts valid 2025 and 2026 @mnnit.ac.in emails and derives year", () => {
  assert.deepEqual(parseCollegeEmail("  Ishwar.20254082@MNNIT.AC.IN "), {
    ok: true,
    value: {
      email: "ishwar.20254082@mnnit.ac.in",
      regNo: "20254082",
      batch: 2025,
      year: 2,
      course: "btech",
    },
  });
  assert.deepEqual(parseCollegeEmail("riya.20260001@mnnit.ac.in"), {
    ok: true,
    value: {
      email: "riya.20260001@mnnit.ac.in",
      regNo: "20260001",
      batch: 2026,
      year: 1,
      course: "btech",
    },
  });
  assert.deepEqual(parseCollegeEmail("a.b.202612345@mnnit.ac.in"), {
    ok: true,
    value: {
      email: "a.b.202612345@mnnit.ac.in",
      regNo: "202612345",
      batch: 2026,
      year: 1,
      course: "btech",
    },
  });
});

test("accepts first-year MCA students: 2026ca and three digits after the last dot", () => {
  for (const [local, regNo] of [["asha.2026ca002", "2026CA002"], ["Asha.2026CA114", "2026CA114"], ["asha.k.2026Ca050", "2026CA050"]])
    assert.deepEqual(
      parseCollegeEmail(`${local}@mnnit.ac.in`),
      { ok: true, value: { email: `${local.toLowerCase()}@mnnit.ac.in`, regNo, batch: 2026, year: 1, course: "mca" } },
      local,
    );
});

test("refuses every other way to write an MCA number", () => {
  for (const local of [
    "asha.2026ca02",
    "asha.2026ca0002",
    "asha.2026mca002",
    "asha.mca2026002",
    "asha.ca2026002",
    "asha.2026-ca-002",
    "asha.2026.ca002",
    "asha_2026ca002",
    "asha2026ca002",
    "2026ca002",
  ])
    assert.deepEqual(parseCollegeEmail(`${local}@mnnit.ac.in`), { ok: false, reason: "invalid_batch" }, local);
});

test("MCA is for the first year only", () => {
  for (const local of ["ravi.2025ca014", "senior.2020ca002", "future.2027ca002"])
    assert.deepEqual(parseCollegeEmail(`${local}@mnnit.ac.in`), { ok: false, reason: "invalid_batch" }, local);
});

test("a name that ends in ca doesn't make a BTech student an MCA one", () => {
  const monica = parseCollegeEmail("monica.20254082@mnnit.ac.in");
  assert.ok(monica.ok && monica.value.regNo === "20254082" && monica.value.year === 2);
  assert.equal(parseCollegeEmail("monica2026001@mnnit.ac.in").ok, false);
});

test("rejects non-@mnnit.ac.in emails and malformed addresses", () => {
  for (const bad of [
    "",
    "ishwar.20254082@gmail.com",
    "ishwar.20254082@cse.mnnit.ac.in",
    "ishwar.20254082@mnnit@ac.in",
    "ishwar.20254082@mnnit.ac.in.evil.com",
    "@mnnit.ac.in",
    ".20260001@mnnit.ac.in",
    "a..20260001@mnnit.ac.in",
    "a b.20260001@mnnit.ac.in",
  ]) {
    assert.equal(normalizeMnnitEmail(bad), null, bad);
    assert.deepEqual(parseCollegeEmail(bad), { ok: false, reason: "invalid_domain" }, bad);
  }
});

test("rejects batches other than 2025 and 2026", () => {
  for (const bad of [
    "ishwar.20244082@mnnit.ac.in",
    "senior.20231234@mnnit.ac.in",
    "future.20270001@mnnit.ac.in",
    "no-reg@mnnit.ac.in",
    "short.2026@mnnit.ac.in",
    "short.202512@mnnit.ac.in",
    "alpha.2026abc1@mnnit.ac.in",
    "short.2026ca@mnnit.ac.in",
    "mixed.2026ca002x@mnnit.ac.in",
  ]) {
    assert.deepEqual(parseCollegeEmail(bad), { ok: false, reason: "invalid_batch" }, bad);
  }
});

test("dev email bypass is always disabled in production", () => {
  assert.equal(isDevEmailBypassEnabled({ NODE_ENV: "development", DEV_BYPASS_EMAIL_CHECK: "true" }), true);
  assert.equal(isDevEmailBypassEnabled({ NODE_ENV: "development", DEV_BYPASS_EMAIL_CHECK: "false" }), false);
  assert.equal(isDevEmailBypassEnabled({ NODE_ENV: "development" }), false);
  assert.equal(isDevEmailBypassEnabled({ NODE_ENV: "production", DEV_BYPASS_EMAIL_CHECK: "true" }), false);
  assert.equal(devTestYear({}), 1);
  assert.equal(devTestYear({ DEV_TEST_YEAR: "2" }), 2);
  assert.equal(devTestYear({ DEV_TEST_YEAR: "9" }), 1);
});
