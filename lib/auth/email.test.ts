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
    },
  });
  assert.deepEqual(parseCollegeEmail("riya.20260001@mnnit.ac.in"), {
    ok: true,
    value: {
      email: "riya.20260001@mnnit.ac.in",
      regNo: "20260001",
      batch: 2026,
      year: 1,
    },
  });
  assert.deepEqual(parseCollegeEmail("a.b.202612345@mnnit.ac.in"), {
    ok: true,
    value: {
      email: "a.b.202612345@mnnit.ac.in",
      regNo: "202612345",
      batch: 2026,
      year: 1,
    },
  });
});

test("accepts MCA registration numbers, such as 2026CA002, in any case", () => {
  for (const email of ["asha.2026ca002@mnnit.ac.in", "Asha.2026CA002@mnnit.ac.in"]) {
    assert.deepEqual(parseCollegeEmail(email), {
      ok: true,
      value: { email: "asha.2026ca002@mnnit.ac.in", regNo: "2026CA002", batch: 2026, year: 1 },
    });
  }
  const second = parseCollegeEmail("ravi.2025ca014@mnnit.ac.in");
  assert.ok(second.ok && second.value.year === 2);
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
    "senior.2020ca002@mnnit.ac.in",
    "short.2026ca@mnnit.ac.in",
    "short.2026ca02@mnnit.ac.in",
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
