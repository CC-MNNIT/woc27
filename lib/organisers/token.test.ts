import assert from "node:assert/strict";
import { test } from "node:test";
import { KNOWN_BROWSER_MS, makeToken, readToken, sameText, SESSION_MS, sign, signingKey } from "./token.ts";

const key = signingKey("a password for tests");
const now = 1_800_000_000_000;

test("a fresh token is accepted until it expires", () => {
  const token = makeToken(key, "session", now);
  assert.equal(readToken(key, "session", token, now)?.expires, now + SESSION_MS);
  assert.ok(readToken(key, "session", token, now + SESSION_MS - 1));
  assert.equal(readToken(key, "session", token, now + SESSION_MS), null);
});

test("any changed character breaks the token", () => {
  const token = makeToken(key, "session", now);
  for (let i = 0; i < token.length; i++) {
    const changed = token.slice(0, i) + (token[i] === "A" ? "B" : "A") + token.slice(i + 1);
    assert.equal(readToken(key, "session", changed, now), null, `character ${i}`);
  }
});

test("a later expiry can't be written in by hand", () => {
  const [kind, id, expires, signature] = makeToken(key, "session", now).split(".");
  assert.equal(readToken(key, "session", [kind, id, Number(expires) + 1, signature].join("."), now), null);
});

test("missing and odd tokens are refused", () => {
  for (const token of [undefined, "", ".", "...", "....", "session.a.9999999999999.", "é.é.é.é"]) {
    assert.equal(readToken(key, "session", token, now), null);
  }
  const body = "session.a.not-a-number";
  assert.equal(readToken(key, "session", `${body}.${sign(key, body)}`, now), null);
});

test("changing the password logs everyone out", () => {
  const token = makeToken(key, "session", now);
  assert.equal(readToken(signingKey("another password"), "session", token, now), null);
  assert.ok(readToken(signingKey("a password for tests"), "session", token, now));
});

test("the known-browser cookie doesn't let anyone in", () => {
  const token = makeToken(key, "browser", now);
  assert.equal(readToken(key, "session", token, now), null);
  assert.equal(readToken(key, "browser", token, now)?.expires, now + KNOWN_BROWSER_MS);
  const [, id, expires, signature] = token.split(".");
  assert.equal(readToken(key, "session", ["session", id, expires, signature].join("."), now), null);
});

test("texts of any length compare", () => {
  assert.ok(sameText("पासवर्ड", "पासवर्ड"));
  assert.ok(!sameText("password", "password "));
  assert.ok(!sameText("", "password"));
});
