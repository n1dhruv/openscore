import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

async function loadAuthModule(name) {
  const source = readFileSync(new URL(`../src/lib/auth/${name}.ts`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source.replace('import "server-only";', ""), {
    compilerOptions: { module: ts.ModuleKind.ESNext },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const auth = await loadAuthModule("crypto");
const { readOnboarding } = await loadAuthModule("onboarding");
process.env.AUTH_ENCRYPTION_KEY = Buffer.alloc(32, 17).toString("base64url");

test("OAuth checks the initiating browser state and rejects tampered or expired transactions", (t) => {
  const now = Date.now();
  const clock = t.mock.method(Date, "now", () => now);
  const state = auth.randomSecret();
  const verifier = auth.randomSecret();
  const transaction = auth.createOAuthTransaction(state, verifier);
  assert.equal(auth.readOAuthVerifier(transaction, state), verifier);
  assert.equal(auth.readOAuthVerifier(transaction, auth.randomSecret()), null);
  assert.equal(auth.readOAuthVerifier(undefined, state), null);
  const tampered = Buffer.from(transaction, "base64url");
  tampered[0] ^= 1;
  assert.equal(auth.readOAuthVerifier(tampered.toString("base64url"), state), null);
  clock.mock.mockImplementation(() => now + auth.oauthMaxAge * 1000);
  assert.equal(auth.readOAuthVerifier(transaction, state), null);
});

test("PKCE uses the standard S256 challenge encoding", () => {
  assert.equal(
    auth.oauthChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"),
    "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
  );
});

test("the database session hash and encrypted provider token bind to the session", () => {
  const secret = auth.randomSecret();
  const hash = auth.sessionHash(secret);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.equal(auth.sessionHash("invalid"), null);
  const context = `42:${hash}`;
  const encrypted = auth.encryptToken("sample-token", context);
  assert.notEqual(auth.encryptToken("sample-token", context), encrypted);
  assert.equal(auth.decryptToken(encrypted, context), "sample-token");
  assert.throws(() => auth.decryptToken(encrypted, `43:${hash}`));
});

test("onboarding validates both answers and rejects duplicate fields", () => {
  const answers = new FormData();
  answers.set("role", "student");
  assert.equal(readOnboarding(answers), null);
  answers.set("skill", "admin");
  assert.equal(readOnboarding(answers), null);
  answers.set("skill", "intermediate");
  assert.deepEqual(readOnboarding(answers), { role: "student", skill: "intermediate" });
  answers.append("role", "other");
  assert.equal(readOnboarding(answers), null);
});
