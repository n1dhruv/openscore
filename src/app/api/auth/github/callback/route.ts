import type { NextRequest } from "next/server";
import { authConfigured, authCookie, authRedirect } from "@/lib/auth/config";
import { readOAuthVerifier } from "@/lib/auth/crypto";
import { exchangeGitHubCode, getGitHubUser } from "@/lib/auth/github";
import { createSession } from "@/lib/auth/session";

export async function GET(request: NextRequest) {
  if (!authConfigured()) return new Response("GitHub sign-in is unavailable.", { status: 503 });
  const params = request.nextUrl.searchParams;
  const oauthCookie = authCookie("oauth");
  const verifier = readOAuthVerifier(request.cookies.get(oauthCookie.name)?.value, params.get("state"));
  if (!verifier || params.getAll("state").length !== 1) return authRedirect("/sign-in?error=state");

  const code = params.get("code");
  let response;
  if (params.has("error") || !code || code.length > 512 || params.getAll("code").length !== 1) {
    response = authRedirect("/sign-in?error=cancelled");
  } else {
    const sessionCookie = authCookie("session");
    let stage = "GitHub verification";
    try {
      const { token, expiresAt } = await exchangeGitHubCode(code, verifier);
      const user = await getGitHubUser(token);
      stage = "session creation";
      const secret = await createSession(user.id, token, expiresAt, request.cookies.get(sessionCookie.name)?.value);
      response = authRedirect("/profile");
      response.cookies.set({ ...sessionCookie, value: secret, expires: expiresAt });
    } catch {
      console.error(`OpenScore sign-in failed during ${stage}.`);
      response = authRedirect("/sign-in?error=github");
    }
  }
  response.cookies.set({ ...oauthCookie, value: "", maxAge: 0 });
  return response;
}
