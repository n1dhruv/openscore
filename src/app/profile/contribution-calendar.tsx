import ContributionSkyline, { type ContributionDay } from "@/components/ui/contribution-skyline";
import type { GitHubContributions } from "@/lib/auth/github";

const dateLabel = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

export function ContributionCalendar({ contributions }: { contributions: GitHubContributions }) {
  const { totalContributions: total, weeks } = contributions.contributionCalendar;
  const days: ContributionDay[] = weeks.flatMap(({ contributionDays }) =>
    contributionDays.map(({ date, contributionCount }) => ({ date, count: contributionCount })),
  );
  const lastDate = days.at(-1)?.date;
  const activeDays = days.filter((day) => day.count > 0);
  const metrics = [
    ["Commits", contributions.totalCommitContributions],
    ["Pull requests", contributions.totalPullRequestContributions],
    ["Issues", contributions.totalIssueContributions],
    ["Reviews", contributions.totalPullRequestReviewContributions],
  ] as const;

  return (
    <section className="surface-card account-card" aria-labelledby="contributions-heading">
      <ContributionSkyline
        data={days}
        endDate={lastDate}
        defaultView="2d"
        palette="github"
        embedded
        title={
          <div>
            <h2 className="section-title" id="contributions-heading">GitHub contributions</h2>
            <p className="section-sub">
              {total.toLocaleString("en")} {total === 1 ? "contribution" : "contributions"} in the past year
            </p>
          </div>
        }
      />
      <dl className="profile-stats">
        {metrics.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count.toLocaleString("en")}</dd></div>)}
      </dl>
      {activeDays.length > 0 && (
        <details className="calendar-dates">
          <summary>Daily contribution counts</summary>
          <ul>
            {activeDays.map(({ date, count }) => (
              <li key={date}><time dateTime={date}>{dateLabel.format(new Date(date))}</time> <strong>{count}</strong></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
