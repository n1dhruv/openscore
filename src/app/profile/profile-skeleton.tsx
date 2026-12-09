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

/** Skeleton placeholder matching the GitHub profile and contribution calendar layout while server data loads. */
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
        <div>
          <div className="skeleton-title-slot">
            <span className="skeleton-block skeleton-section-title" />
          </div>
          <div className="skeleton-line-slot">
            <span className="skeleton-block skeleton-sub" />
          </div>
        </div>

        <div className="calendar-scroll">
          <div className="calendar-grid">
            {CALENDAR_WEEKS.map((weekIndex) => (
              <div
                className="calendar-week skeleton-calendar-week"
                key={weekIndex}
                style={{ animationDelay: `${weekIndex * 25 - 1800}ms` }}
              >
                <span className="calendar-month">
                  {MONTH_WEEK_INDEXES.has(weekIndex) && (
                    <span className="skeleton-calendar-month" />
                  )}
                </span>
                {CALENDAR_DAYS.map((weekday) => (
                  <span
                    key={weekday}
                    className="calendar-day skeleton-calendar-day"
                    style={{ gridRow: weekday + 2 }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="calendar-legend">
          <span className="skeleton-block skeleton-legend-label" />
          {LEGEND_SQUARES.map((square) => (
            <span key={square} className="calendar-day skeleton-calendar-day skeleton-block" />
          ))}
          <span className="skeleton-block skeleton-legend-label" style={{ width: "2rem" }} />
        </div>

        <SkeletonStatRow specs={CONTRIBUTION_STAT_SPECS} />

        <div className="skeleton-details-row">
          <span className="skeleton-block skeleton-details-caret" />
          <span className="skeleton-block skeleton-details-label" />
        </div>
      </div>
    </div>
  );
}
