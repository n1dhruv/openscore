import "server-only";
import { githubOAuthConfig } from "./config";
import { oauthChallenge } from "./crypto";

export const maxSessionAge = 8 * 60 * 60;

export function githubAuthorizationUrl(state: string, verifier: string) {
  const { clientId, redirectUri } = githubOAuthConfig();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "",
    state,
    code_challenge: oauthChallenge(verifier),
    code_challenge_method: "S256",
  }).toString();
  return url;
}

export class GitHubRequestError extends Error {
  constructor(readonly status: number) {
    super("GitHub rejected the request.");
  }
}

async function githubJson<T>(url: string, options: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    cache: "no-store",
    // Older Workers compatibility dates require manual redirect handling.
    redirect: "manual",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new GitHubRequestError(response.status);
  return response.json();
}

export async function exchangeGitHubCode(code: string, verifier: string) {
  const { clientId, clientSecret, redirectUri } = githubOAuthConfig();
  const result = await githubJson<{
    access_token?: unknown;
    token_type?: unknown;
    scope?: unknown;
    expires_in?: number;
  }>("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
      code_verifier: verifier,
    }),
  });
  const { access_token: token, token_type: type, scope, expires_in: expiresIn = maxSessionAge } = result;
  if (typeof token !== "string" || !/^[A-Za-z0-9._~-]{1,512}$/.test(token) ||
    type !== "bearer" || scope !== "" || !Number.isSafeInteger(expiresIn) || expiresIn <= 0) {
    throw new Error("GitHub did not issue a public-access bearer token.");
  }
  return { token, expiresAt: new Date(Date.now() + Math.min(expiresIn, maxSessionAge) * 1000) };
}

function githubHeaders(token: string) {
  return {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${token}`,
    "User-Agent": "OpenScore",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

export type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
};

export async function getGitHubUser(token: string) {
  const user = await githubJson<GitHubUser>("https://api.github.com/user", { headers: githubHeaders(token) });
  if (!Number.isSafeInteger(user.id) || user.id <= 0 || !/^[A-Za-z0-9-]{1,39}$/.test(user.login)) {
    throw new Error("GitHub did not return a valid account.");
  }
  return user;
}

type ContributionCalendar = {
  totalContributions: number;
  weeks: {
    firstDay: string;
    contributionDays: {
      date: string;
      weekday: number;
      contributionCount: number;
      contributionLevel: string;
    }[];
  }[];
};

export type GitHubContributions = {
  contributionCalendar: ContributionCalendar;
  totalCommitContributions: number;
  totalIssueContributions: number;
  totalPullRequestContributions: number;
  totalPullRequestReviewContributions: number;
};

export type GitHubRepository = {
  name: string;
  description: string | null;
  primaryLanguage: { name: string } | null;
  stargazerCount: number;
};

export async function getGitHubActivity(token: string) {
  const result = await githubJson<{
    data?: {
      viewer?: {
        contributionsCollection?: GitHubContributions;
        repositories?: { nodes?: (GitHubRepository | null)[] };
      };
    };
  }>("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...githubHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `query OpenScoreActivity {
        viewer {
          contributionsCollection {
            totalCommitContributions
            totalIssueContributions
            totalPullRequestContributions
            totalPullRequestReviewContributions
            contributionCalendar {
              totalContributions
              weeks {
                firstDay
                contributionDays { date weekday contributionCount contributionLevel }
              }
            }
          }
          repositories(first: 4, ownerAffiliations: [OWNER], privacy: PUBLIC, orderBy: {field: PUSHED_AT, direction: DESC}) {
            nodes { name description primaryLanguage { name } stargazerCount }
          }
        }
      }`,
    }),
  });
  const viewer = result.data?.viewer;
  const contributions = viewer?.contributionsCollection;
  return {
    contributions: contributions?.contributionCalendar ? contributions : null,
    repositories: viewer?.repositories?.nodes?.filter((repository) => repository !== null) ?? null,
  };
}
