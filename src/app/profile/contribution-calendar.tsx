import type { GitHubContributions } from "@/lib/auth/github";

const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const dateLabel = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });
const intensityLevels = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

export function ContributionCalendar({ contributions }: { contributions: GitHubContributions }) {
  const { totalContributions: total, weeks } = contributions.contributionCalendar;
  const activeDays = weeks.flatMap(({ contributionDays }) => contributionDays.filter((day) => day.contributionCount > 0));
  const metrics = [
    ["Commits", contributions.totalCommitContributions],
    ["Pull requests", contributions.totalPullRequestContributions],
    ["Issues", contributions.totalIssueContributions],
    ["Reviews", contributions.totalPullRequestReviewContributions],
  ] as const;

  return (
    <section className="surface-card account-card" aria-labelledby="contributions-heading">
      <div>
        <h2 className="section-title" id="contributions-heading">GitHub contributions</h2>
        <p className="section-sub">
          {total.toLocaleString("en")} {total === 1 ? "contribution" : "contributions"} in the past year
        </p>
      </div>
      <div className="calendar-scroll" role="region" aria-label="Contribution calendar" tabIndex={0}>
        <div className="calendar-grid" aria-hidden="true">
          {weeks.map(({ firstDay, contributionDays }) => {
            const monthStart = contributionDays.find(({ date }) => date.endsWith("-01"));
            return (
              <div className="calendar-week" key={firstDay}>
                <span className="calendar-month">{monthStart && month.format(new Date(monthStart.date))}</span>
                {contributionDays.map(({ date, weekday, contributionCount, contributionLevel }) => (
                  <span
                    key={date}
                    className="calendar-day"
                    data-level={contributionLevel}
                    style={{ gridRow: weekday + 2 }}
                    title={`${dateLabel.format(new Date(date))}: ${contributionCount}`}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
      <div className="calendar-legend" aria-label="Darker to brighter squares indicate fewer to more contributions">
        Less {intensityLevels.map((level) => <span key={level} className="calendar-day" data-level={level} aria-hidden="true" />)} More
      </div>
      <dl className="profile-stats">
        {metrics.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count.toLocaleString("en")}</dd></div>)}
      </dl>
      {activeDays.length > 0 && (
        <details className="calendar-dates">
          <summary>Daily contribution counts</summary>
          <ul>
            {activeDays.map(({ date, contributionCount }) => (
              <li key={date}><time dateTime={date}>{dateLabel.format(new Date(date))}</time> <strong>{contributionCount}</strong></li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
