import assert from "node:assert/strict";
import { test } from "node:test";
import {
  makeOAuthStateToken,
  makeSessionToken,
  OAUTH_STATE_MS,
  readOAuthStateToken,
  readSessionToken,
  safeNextPath,
  SESSION_MS,
} from "./token.ts";

const secret = "test-auth-secret-1234567890";
const now = 1_800_000_000_000;

test("round-trips a signed student session until expiry", () => {
  const token = makeSessionToken(
    secret,
    { email: "riya.20260001@mnnit.ac.in", name: "Riya", regNo: "20260001", year: 1 },
    now,
  );
  const parsed = readSessionToken(secret, token, now + SESSION_MS - 1);
  assert.ok(parsed);
  assert.equal(parsed.email, "riya.20260001@mnnit.ac.in");
  assert.equal(parsed.year, 1);
  assert.equal(readSessionToken(secret, token, now + SESSION_MS), null);
});

test("rejects tampered tokens or wrong secret", () => {
  const token = makeSessionToken(
    secret,
    { email: "riya.20260001@mnnit.ac.in", name: "Riya", regNo: "20260001", year: 1 },
    now,
  );
  assert.equal(readSessionToken("other-secret", token, now), null);
  const tampered = token.slice(0, -1) + (token.at(-1) === "A" ? "B" : "A");
  assert.equal(readSessionToken(secret, tampered, now), null);
  assert.equal(readSessionToken(secret, "invalid", now), null);
});

test("round-trips oauth state token and prevents open redirects", () => {
  const { token, state, verifier } = makeOAuthStateToken(secret, "/dashboard?tab=invites", now);
  const parsed = readOAuthStateToken(secret, token, now + 1000);
  assert.ok(parsed);
  assert.equal(parsed.state, state);
  assert.equal(parsed.verifier, verifier);
  assert.equal(parsed.next, "/dashboard?tab=invites");
  assert.equal(readOAuthStateToken(secret, token, now + OAUTH_STATE_MS), null);

  assert.equal(safeNextPath("https://evil.com"), "/dashboard");
  assert.equal(safeNextPath("//evil.com"), "/dashboard");
  assert.equal(safeNextPath("/\\evil.com"), "/dashboard");
  assert.equal(safeNextPath("/dashboard"), "/dashboard");
});
