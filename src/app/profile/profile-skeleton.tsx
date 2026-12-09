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

const SKYLINE_BAR_HEIGHTS = [
  24, 38, 18, 52, 34, 46, 20, 64, 42, 30, 56, 72,
  36, 48, 26, 60, 44, 28, 68, 50, 34, 42, 58, 32,
] as const;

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

function CornerStatSkeleton({ align }: { align: "start" | "end" }) {
  return (
    <div className={`skeleton-corner-stat ${align === "end" ? "items-end text-right" : "items-start"}`}>
      <span className="skeleton-block skeleton-corner-label" />
      <div className="skeleton-corner-metric">
        <span className="skeleton-block skeleton-corner-number" />
        <div className="skeleton-corner-unit">
          <span className="skeleton-block skeleton-corner-unit-line" />
          <span className="skeleton-block skeleton-corner-sub" />
        </div>
      </div>
    </div>
  );
}

/** Skeleton placeholder matching the GitHub profile and 3D contribution skyline layout while server data loads. */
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
          <div className="skeleton-skyline-stage-wrap">
            <div className="skeleton-skyline-stage">
              <div className="skeleton-skyline-bars">
                {SKYLINE_BAR_HEIGHTS.map((height, index) => (
                  <span
                    key={index}
                    className="skeleton-block skeleton-skyline-bar"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${index * 45 - 1800}ms`,
                    }}
                  />
                ))}
              </div>

              <div className="skeleton-corners-top-right">
                <CornerStatSkeleton align="end" />
                <CornerStatSkeleton align="end" />
              </div>

              <div className="skeleton-corners-bottom-left">
                <CornerStatSkeleton align="start" />
                <CornerStatSkeleton align="start" />
              </div>
            </div>
          </div>

          <div className="skeleton-mobile-stats">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="skeleton-mobile-stat">
                <span className="skeleton-block skeleton-mobile-stat-label" />
                <span className="skeleton-block skeleton-mobile-stat-value" />
                <span className="skeleton-block skeleton-mobile-stat-sub" />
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

        <div className="skeleton-details-row">
          <span className="skeleton-block skeleton-details-caret" />
          <span className="skeleton-block skeleton-details-label" />
        </div>
      </div>
    </div>
  );
}
