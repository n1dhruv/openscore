import { NextResponse } from "next/server";
import { appOrigin } from "@/lib/auth/config";
import { getSession, sessionGitHubToken } from "@/lib/auth/session";
import { inspectGitHubPr, GitHubPrFetchError } from "@/lib/github-pr";
import { recordLeagueSubmission } from "@/lib/league";
import { parseGitHubPrUrl } from "@/lib/pr-url";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== appOrigin()) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const rawUrl =
    body && typeof body === "object" && "url" in body && typeof body.url === "string"
      ? body.url
      : "";
  const parsed = parseGitHubPrUrl(rawUrl);
  if (!parsed) {
    return NextResponse.json(
      { error: "Enter a valid GitHub PR URL like https://github.com/owner/repo/pull/123." },
      { status: 400 },
    );
  }

  const session = await getSession().catch(() => undefined);
  let token: string | null = null;
  try {
    if (session) token = sessionGitHubToken(session);
  } catch {
    // Public PR inspection is still available with an expired session.
  }

  try {
    const { payload, evidence } = await inspectGitHubPr(parsed, token, token && session ? Number(session.github_user_id) : undefined);
    payload.leagueCredit = token && session
      ? await recordLeagueSubmission(session, payload, evidence).catch(() => ({ status: "unavailable" as const }))
      : { status: session === undefined ? "unavailable" : "sign_in_required" };
    return NextResponse.json(payload, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (error instanceof GitHubPrFetchError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Could not fetch pull request details from GitHub. Try again shortly." },
      { status: 502 },
    );
  }
}
