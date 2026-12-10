import { NextResponse } from "next/server";
import { appOrigin } from "@/lib/auth/config";
import { getSession, sessionGitHubToken } from "@/lib/auth/session";
import { fetchFullGitHubPr, GitHubPrFetchError } from "@/lib/github-pr";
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

  let token: string | null = null;
  const session = await getSession().catch(() => null);
  if (session) {
    try {
      token = sessionGitHubToken(session);
    } catch {
      token = null;
    }
  }

  try {
    const payload = await fetchFullGitHubPr(parsed, token, token && session ? Number(session.github_user_id) : undefined);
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
