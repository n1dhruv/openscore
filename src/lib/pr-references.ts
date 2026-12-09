import type { PrActor } from "./pr-types";

export type IssueReference = {
  owner: string;
  repo: string;
  number: number;
  isClosing: boolean;
};

/** Extract unique GitHub issue references from PR titles, bodies, and commit messages. */
export function extractReferencedIssues(
  texts: string[],
  defaultOwner: string,
  defaultRepo: string,
): IssueReference[] {
  const seen = new Map<string, IssueReference>();

  const closingKeyword =
    /\b(?:close|closes|closed|fix|fixes|fixed|resolve|resolves|resolved):?\s+(?:https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)\/issues\/([1-9]\d{0,9})|([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)#([1-9]\d{0,9})|#([1-9]\d{0,9}))\b/gi;
  const issueUrlRe =
    /https:\/\/github\.com\/([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)\/issues\/([1-9]\d{0,9})\b/gi;
  const hashIssueRe = /(?:^|[\s(])(?:([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+))?#([1-9]\d{0,9})\b/g;

  for (const text of texts) {
    if (!text) continue;
    for (const match of text.matchAll(closingKeyword)) {
      const owner = match[1] ?? match[4] ?? defaultOwner;
      const repo = match[2] ?? match[5] ?? defaultRepo;
      const num = Number(match[3] ?? match[6] ?? match[7]);
      if (!Number.isSafeInteger(num) || num <= 0) continue;
      const key = `${owner.toLowerCase()}/${repo.toLowerCase()}#${num}`;
      seen.set(key, { owner, repo, number: num, isClosing: true });
    }
    for (const match of text.matchAll(issueUrlRe)) {
      const owner = match[1];
      const repo = match[2];
      const num = Number(match[3]);
      if (!Number.isSafeInteger(num) || num <= 0) continue;
      const key = `${owner.toLowerCase()}/${repo.toLowerCase()}#${num}`;
      if (!seen.has(key)) {
        seen.set(key, { owner, repo, number: num, isClosing: false });
      }
    }
    for (const match of text.matchAll(hashIssueRe)) {
      const owner = match[1] ?? defaultOwner;
      const repo = match[2] ?? defaultRepo;
      const num = Number(match[3]);
      if (!Number.isSafeInteger(num) || num <= 0) continue;
      const key = `${owner.toLowerCase()}/${repo.toLowerCase()}#${num}`;
      if (!seen.has(key)) {
        seen.set(key, { owner, repo, number: num, isClosing: false });
      }
    }
  }

  return [...seen.values()];
}

export function normalizeActor(
  actor: {
    id?: number | null;
    login?: string | null;
    avatar_url?: string | null;
    html_url?: string | null;
  } | null | undefined,
  association: string | null = null,
): PrActor {
  const login = actor?.login || "ghost";
  return {
    id: typeof actor?.id === "number" ? actor.id : null,
    login,
    avatarUrl: actor?.avatar_url ?? null,
    url: actor?.html_url ?? `https://github.com/${encodeURIComponent(login)}`,
    association,
  };
}
