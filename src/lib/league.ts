import "server-only";
import { database } from "./database";
import type { FetchedPrPayload, PrLeagueCredit } from "./pr-types";
import { parseGitHubPrUrl } from "./pr-url";
import { scorePullRequest, type PrScoreV1, type PrScoringEvidenceV1 } from "./scoring-engine";

type CreditSession = { github_user_id: string; token_hash: string };

export async function recordLeagueSubmission(
  session: CreditSession,
  payload: FetchedPrPayload,
  evidence: PrScoringEvidenceV1 | null,
): Promise<PrLeagueCredit> {
  const { pr } = payload;
  if (pr.author.id !== null && String(pr.author.id) !== session.github_user_id) {
    return { status: "not_author" };
  }
  if (!evidence || String(evidence.contributorId) !== session.github_user_id) {
    return { status: "pending", reason: "incomplete_pr" };
  }

  const score = scorePullRequest(evidence);
  const canonical = parseGitHubPrUrl(payload.canonicalUrl);
  if (!canonical || !/^[A-Za-z0-9-]{1,39}$/.test(pr.author.login)) {
    return { status: "pending", reason: "incomplete_pr" };
  }
  if (score.prId === null || evidence.repository.visibility !== "public") {
    return score.status === "scored" ? { status: "unavailable" } : { status: score.status, reason: score.reason };
  }

  // One row per GitHub PR. Once credited, refreshes can update the link and login while preserving the award.
  const sql = database();
  const [saved] = await sql`
    insert into openscore_pr_submissions (
      github_pr_id, github_user_id, github_login, pr_url, pr_title, evidence, score
    )
    select ${score.prId}, github_user_id, ${pr.author.login}, ${canonical.canonicalUrl},
           ${pr.title}, ${JSON.stringify(evidence)}::jsonb, ${JSON.stringify(score)}::jsonb
    from openscore_sessions
    where token_hash = ${session.token_hash} and github_user_id = ${session.github_user_id}
      and expires_at > now()
    on conflict (github_pr_id) do update set
      github_login = excluded.github_login,
      pr_url = excluded.pr_url,
      pr_title = excluded.pr_title,
      evidence = case when openscore_pr_submissions.status = 'scored'
        then openscore_pr_submissions.evidence else excluded.evidence end,
      score = case when openscore_pr_submissions.status = 'scored'
        then openscore_pr_submissions.score else excluded.score end,
      updated_at = now()
    where openscore_pr_submissions.github_user_id = excluded.github_user_id
    returning score
  ` as { score: PrScoreV1 }[];

  if (!saved) return { status: "unavailable" };
  return saved.score.status === "scored"
    ? { status: "credited", score: saved.score }
    : { status: saved.score.status, reason: saved.score.reason };
}

type LeagueStanding = {
  github_user_id: string;
  github_login: string;
  rank: string;
  position: number;
  total_tenths: number;
  pr_count: number;
};

type LeagueSubmission = {
  github_pr_id: string;
  pr_url: string;
  pr_title: string;
  score: PrScoreV1;
};

export const leagueStandingsLimit = 50;

export async function getLeague(viewerId: string | null) {
  const sql = database();
  const standingsQuery = sql`
    with totals as (
      select github_user_id, sum(total_tenths) as points, count(*) as pr_count,
             (array_agg(github_login order by updated_at desc, github_pr_id desc))[1] as github_login
      from openscore_pr_submissions
      where status = 'scored'
      group by github_user_id
    ), standings as (
      select *, rank() over (order by points desc) as rank,
             row_number() over (order by points desc, github_user_id) as position
      from totals
    )
    select github_user_id::text, github_login, rank::text, position::integer,
           points::double precision as total_tenths, pr_count::integer
    from standings
    where position <= ${leagueStandingsLimit} or github_user_id = ${viewerId}::bigint
    order by standings.position
  `;
  const submissionsQuery = sql`
    select github_pr_id::text, pr_url, pr_title, score
    from openscore_pr_submissions
    where github_user_id = ${viewerId}
    order by updated_at desc, openscore_pr_submissions.github_pr_id desc
  `;
  const [standings, submissions] = await sql.transaction([standingsQuery, submissionsQuery], {
    isolationLevel: "RepeatableRead",
    readOnly: true,
  }) as [LeagueStanding[], LeagueSubmission[]];
  return { standings, submissions };
}
