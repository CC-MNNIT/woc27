import assert from "node:assert/strict";
import { test } from "node:test";
import { buildGoogleAuthUrl } from "./google.ts";

test("sets hd=mnnit.ac.in by default and omits it when restrictDomain is false", () => {
  const base = {
    clientId: "test-client",
    redirectUri: "http://localhost:3000/api/auth/callback/google",
    state: "abc",
    verifier: "def",
  };
  assert.equal(new URL(buildGoogleAuthUrl(base)).searchParams.get("hd"), "mnnit.ac.in");
  assert.equal(new URL(buildGoogleAuthUrl({ ...base, restrictDomain: true })).searchParams.get("hd"), "mnnit.ac.in");
  assert.equal(new URL(buildGoogleAuthUrl({ ...base, restrictDomain: false })).searchParams.get("hd"), null);
});
