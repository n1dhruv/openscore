import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GitHubSignInButton } from "@/components/auth-buttons";
import { authConfigured } from "@/lib/auth/config";
import { getSession } from "@/lib/auth/session";
import { getLeague, leagueStandingsLimit } from "@/lib/league";
import { scoreReasons } from "@/lib/pr-score-messages";
import { formatPoints, scoreFactors } from "@/lib/scoring-spec";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import styles from "./league.module.css";

export const metadata: Metadata = { title: "League" };

export default function LeaguePage() {
  return (
    <>
      <header className={styles.topBar}>
        <WorkspaceSidebarTrigger showMobileBrand />
      </header>
      <main className={styles.content} id="workspace-content" tabIndex={-1}>
        <div className={styles.heading}>
          <div>
            <h1>League</h1>
            <p>All-time standings for verified open-source contributions.</p>
          </div>
          <Link href="/app" className="btn btn-secondary">Score a PR</Link>
        </div>
        <Suspense fallback={<p className={styles.notice} role="status">Loading standings…</p>}>
          <LeagueContent />
        </Suspense>
      </main>
    </>
  );
}

async function LeagueContent() {
  const session = await getSession().catch(() => undefined);
  const viewerId = session?.github_user_id ?? null;
  const league = await getLeague(viewerId).catch(() => null);
  if (!league) {
    return <p className={styles.notice} role="alert">League standings are temporarily unavailable. Reload to try again.</p>;
  }

  const { standings, submissions } = league;
  const personal = standings.find((standing) => standing.github_user_id === viewerId);
  const leaders = standings.filter((standing) => standing.position <= leagueStandingsLimit);

  return (
    <>
      {session ? (
        <section className={styles.personal} aria-labelledby="my-standing">
          <h2 id="my-standing">Your standing</h2>
          <dl className={styles.metrics}>
            <div>
              <dt>Rank</dt>
              <dd>{personal ? `#${personal.rank}` : "Unranked"}</dd>
            </div>
            <div>
              <dt>Points</dt>
              <dd>{formatPoints(personal?.total_tenths ?? 0)}</dd>
            </div>
            <div>
              <dt>Credited PRs</dt>
              <dd>{personal?.pr_count ?? 0}</dd>
            </div>
          </dl>
        </section>
      ) : session === null ? (
        <div className={styles.signIn}>
          <p>Sign in to see your rank and PR history.</p>
          <GitHubSignInButton disabled={!authConfigured()} className="btn btn-secondary" />
        </div>
      ) : (
        <p className={styles.notice} role="status">Your personal standing is temporarily unavailable.</p>
      )}

      <section className={styles.section} aria-labelledby="global-standings">
        <h2 id="global-standings">Global standings</h2>
        {leaders.length > 0 ? (
          <table className={styles.standings} aria-labelledby="global-standings">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Contributor</th>
                <th scope="col">PRs</th>
                <th scope="col">Points</th>
              </tr>
            </thead>
            <tbody>
              {leaders.map((standing) => (
                <tr key={standing.github_user_id} data-viewer={standing.github_user_id === viewerId}>
                  <td>#{standing.rank}</td>
                  <td>
                    <a href={`https://github.com/${standing.github_login}`}>@{standing.github_login}</a>
                    {standing.github_user_id === viewerId && <span className={styles.you}>You</span>}
                  </td>
                  <td>{standing.pr_count}</td>
                  <td>{formatPoints(standing.total_tenths)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className={styles.notice}>The league opens with its first credited PR. Submit a merged PR you opened on GitHub.</p>
        )}
      </section>

      {session && (
        <section className={styles.section} aria-labelledby="my-pull-requests">
          <h2 id="my-pull-requests">Your PR submissions</h2>
          {submissions.length > 0 ? (
            <ul className={styles.submissions}>
              {submissions.map(({ github_pr_id, pr_url, pr_title, score }) => (
                <li key={github_pr_id} className={styles.submission}>
                  <div className={styles.submissionHeader}>
                    <a href={pr_url}>{pr_title}</a>
                    <span className={styles.submissionStatus} data-status={score.status}>
                      {score.status === "scored" ? `${formatPoints(score.totalTenths)} pts`
                        : score.status === "pending" ? "Pending" : "Ineligible"}
                    </span>
                  </div>
                  {score.status === "scored" ? (
                    <details className={styles.breakdown}>
                      <summary>Score breakdown</summary>
                      <dl>
                        {scoreFactors.map(({ key, label }) => (
                          <div key={key}>
                            <dt>{label}</dt>
                            <dd>{formatPoints(score.breakdown[key].tenths)}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ) : (
                    <p>{scoreReasons[score.reason]}{" "}{score.status === "pending" && (
                      <Link href={`/app?pr=${encodeURIComponent(pr_url)}`}>Resubmit PR</Link>
                    )}</p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.notice}>PRs you submit from your GitHub account will appear here.</p>
          )}
        </section>
      )}
    </>
  );
}
