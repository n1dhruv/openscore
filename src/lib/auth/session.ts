import "server-only";
import { neon } from "@neondatabase/serverless";
import { cookies } from "next/headers";
import { cache } from "react";
import { authConfigured, authCookie } from "./config";
import { decryptToken, encryptToken, randomSecret, sessionHash, hashSecret } from "./crypto";
import type { OnboardingAnswers } from "./onboarding";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required.");
  return neon(url, { fetchOptions: { signal: AbortSignal.timeout(10_000) } });
}

type Session = {
  token_hash: string;
  github_user_id: string;
  encrypted_github_token: string;
  onboarded: boolean;
  contributor_role: string | null;
  skill_level: string | null;
};

export const getSession = cache(async (): Promise<Session | null> => {
  const cookieStore = await cookies();
  if (!authConfigured()) return null;
  const secret = cookieStore.get(authCookie("session").name)?.value;
  const tokenHash = sessionHash(secret);
  if (!tokenHash) return null;

  const sql = database();
  const [session] = await sql`
    select s.token_hash, s.github_user_id::text, s.encrypted_github_token,
           u.contributor_role is not null as onboarded,
           u.contributor_role, u.skill_level
    from openscore_sessions s
    join openscore_users u using (github_user_id)
    where s.token_hash = ${tokenHash} and s.expires_at > now()
  ` as Session[];
  return session ?? null;
});

export async function createSession(githubId: number, token: string, expiresAt: Date, previousSecret?: string) {
  const secret = randomSecret();
  const tokenHash = hashSecret(secret);
  const encrypted = encryptToken(token, `${githubId}:${tokenHash}`);
  const sql = database();
  await sql.transaction([
    sql`insert into openscore_users (github_user_id) values (${githubId}) on conflict do nothing`,
    sql`delete from openscore_sessions
        where token_hash = ${sessionHash(previousSecret)}
           or (github_user_id = ${githubId} and expires_at <= now())`,
    sql`insert into openscore_sessions (token_hash, github_user_id, encrypted_github_token, expires_at)
        values (${tokenHash}, ${githubId}, ${encrypted}, ${expiresAt.toISOString()})`,
  ]);
  return secret;
}

export function sessionGitHubToken(session: Session) {
  return decryptToken(session.encrypted_github_token, `${session.github_user_id}:${session.token_hash}`);
}

export async function deleteSession(secret: string | undefined) {
  const tokenHash = sessionHash(secret);
  if (!tokenHash) return;
  const sql = database();
  await sql`delete from openscore_sessions where token_hash = ${tokenHash}`;
}

export async function saveOnboarding(session: Session, answers: OnboardingAnswers) {
  const sql = database();
  await sql`
    update openscore_users
    set contributor_role = ${answers.role}, skill_level = ${answers.skill}
    where contributor_role is null and github_user_id = (
      select github_user_id from openscore_sessions
      where token_hash = ${session.token_hash} and expires_at > now()
    )
  `;
}
