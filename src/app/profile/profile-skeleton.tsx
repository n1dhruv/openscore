const PROFILE_META_WIDTHS = ["5.25rem", "7.5rem", "7rem", "3.75rem"] as const;

type StatSpec = { readonly label: string; readonly value: string };

const PROFILE_STAT_SPECS: readonly StatSpec[] = [
  { label: "7.75rem", value: "2.25rem" },
  { label: "4.25rem", value: "2.5rem" },
  { label: "4.25rem", value: "2rem" },
];

const CONTRIBUTION_STAT_SPECS: readonly StatSpec[] = [
  { label: "3.25rem", value: "2.75rem" },
  { label: "5rem", value: "2rem" },
  { label: "2.4rem", value: "1.75rem" },
  { label: "3rem", value: "1.75rem" },
];

const CALENDAR_WEEKS = Array.from({ length: 53 }, (_, index) => index);
const CALENDAR_DAYS = [0, 1, 2, 3, 4, 5, 6] as const;
const MONTH_WEEK_INDEXES = new Set([2, 6, 11, 15, 19, 24, 28, 33, 37, 41, 46, 50]);
const LEGEND_SQUARES = [0, 1, 2, 3, 4] as const;

function SkeletonStatRow({ specs }: { specs: readonly StatSpec[] }) {
  return (
    <div className="profile-stats">
      {specs.map(({ label, value }, index) => (
        <div key={index} className="skeleton-stat">
          <span className="skeleton-stat-label-slot">
            <span className="skeleton-block skeleton-stat-label" style={{ width: label }} />
          </span>
          <span className="skeleton-stat-value-slot">
            <span className="skeleton-block skeleton-stat-value" style={{ width: value }} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** Skeleton placeholder for the GitHub profile while server data loads. */
export function ProfileSkeleton() {
  return (
    <div className="profile-skeleton" role="status" aria-busy="true">
      <span className="sr-only">Loading your GitHub profile…</span>

      <div className="surface-card account-card profile-skeleton-card" aria-hidden="true">
        <div className="profile-heading">
          <span className="profile-avatar skeleton-block skeleton-avatar" />
          <div className="skeleton-identity">
            <div className="skeleton-title-slot">
              <span className="skeleton-block skeleton-title" />
            </div>
            <div className="profile-handle">
              <span className="skeleton-block skeleton-handle" />
            </div>
          </div>
          <div className="profile-heading-action">
            <span className="skeleton-block skeleton-btn" />
          </div>
        </div>

        <div className="skeleton-line-slot">
          <span className="skeleton-block skeleton-bio" />
        </div>

        <ul className="profile-meta">
          {PROFILE_META_WIDTHS.map((width, index) => (
            <li key={index} className="skeleton-meta-slot">
              <span className="skeleton-block skeleton-meta-bar" style={{ width }} />
            </li>
          ))}
        </ul>

        <SkeletonStatRow specs={PROFILE_STAT_SPECS} />
      </div>

      <div className="surface-card account-card profile-skeleton-card" aria-hidden="true">
        <div className="skeleton-skyline-header">
          <div>
            <div className="skeleton-title-slot">
              <span className="skeleton-block skeleton-section-title" />
            </div>
            <div className="skeleton-line-slot">
              <span className="skeleton-block skeleton-sub" />
            </div>
          </div>
          <span className="skeleton-block skeleton-toggle" />
        </div>

        <div className="skeleton-skyline-frame">
          <div className="skeleton-heatmap-wrap">
            <div className="skeleton-heatmap-row">
              <div className="skeleton-weekdays">
                <span className="skeleton-weekday-spacer" />
                {CALENDAR_DAYS.map((day) => (
                  <span key={day} className="skeleton-weekday-cell">
                    {(day === 1 || day === 3 || day === 5) && (
                      <span className="skeleton-block skeleton-weekday-label" />
                    )}
                  </span>
                ))}
              </div>
              <div className="skeleton-heatmap-grid">
                {CALENDAR_WEEKS.map((weekIndex) => (
                  <div
                    key={weekIndex}
                    className="skeleton-heatmap-week"
                    style={{ animationDelay: `${weekIndex * 25 - 1800}ms` }}
                  >
                    <span className="skeleton-heatmap-month-cell">
                      {MONTH_WEEK_INDEXES.has(weekIndex) && (
                        <span className="skeleton-heatmap-month" />
                      )}
                    </span>
                    {CALENDAR_DAYS.map((weekday) => (
                      <span key={weekday} className="skeleton-heatmap-day" />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="skeleton-summary-stats">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="skeleton-summary-stat">
                <span className="skeleton-block skeleton-summary-label" />
                <span className="skeleton-block skeleton-summary-value" />
                <span className="skeleton-block skeleton-summary-sub" />
              </div>
            ))}
          </div>

          <div className="skeleton-skyline-footer">
            <span className="skeleton-block skeleton-skyline-hint" />
            <div className="skeleton-skyline-legend">
              <span className="skeleton-block skeleton-legend-label" />
              {LEGEND_SQUARES.map((square) => (
                <span key={square} className="skeleton-block skeleton-legend-square" />
              ))}
              <span className="skeleton-block skeleton-legend-label" style={{ width: "2rem" }} />
            </div>
          </div>
        </div>

        <SkeletonStatRow specs={CONTRIBUTION_STAT_SPECS} />
      </div>

      <div className="surface-card account-card profile-skeleton-card" aria-hidden="true">
        <div className="profile-repositories-heading">
          <div className="skeleton-title-slot">
            <span className="skeleton-block skeleton-section-title" />
          </div>
          <span className="skeleton-block skeleton-repository-link" />
        </div>
        <ul className="profile-repositories">
          {[0, 1, 2, 3].map((index) => (
            <li key={index}>
              <div className="profile-repository">
                <span className="skeleton-block skeleton-repository-name" />
                <span className="skeleton-block skeleton-repository-description" />
                <span className="skeleton-block skeleton-repository-meta" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
