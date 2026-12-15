import type { CSSProperties } from "react";
import { WorkspaceSidebarTrigger } from "../workspace-shell";
import styles from "./profile.module.css";

const TOP_ACTION_WIDTHS = ["4.9rem", "4.45rem", "4.75rem", "5.25rem"] as const;
const STAT_LABEL_WIDTHS = ["3.6rem", "4.4rem", "4.3rem", "4.9rem", "4.6rem"] as const;
const ACTIVITY_TAB_WIDTHS = ["2.25rem", "3rem", "4.4rem"] as const;
const METRIC_LABEL_WIDTHS = ["3.4rem", "4.5rem", "2.8rem", "3.3rem"] as const;
const REPO_PLACEHOLDERS = [0, 1, 2, 3] as const;

/** Skeleton placeholder matching the loaded workspace profile layout. */
export function ProfileSkeleton() {
  return (
    <div className={styles.profileShell}>
      <header className={styles.topBar}>
        <div className={styles.topBarLeft}>
          <WorkspaceSidebarTrigger />
          <span
            className={`${styles.skeletonBlock} ${styles.skeletonSearchPill}`}
            aria-hidden="true"
          />
        </div>

        <div className={styles.topBarActions} aria-hidden="true">
          {TOP_ACTION_WIDTHS.map((width, index) => (
            <span
              key={index}
              className={`${styles.skeletonBlock} ${styles.skeletonTopAction}`}
              style={{ "--skeleton-width": width } as CSSProperties}
            />
          ))}
        </div>
      </header>

      <main
        className={styles.content}
        id="workspace-content"
        tabIndex={-1}
        role="status"
        aria-busy="true"
      >
        <span className="sr-only">Loading your GitHub profile…</span>

        <div className={styles.skeleton} aria-hidden="true">
          <section className={styles.hero}>
            <div className={styles.heroHeader}>
              <div className={`${styles.avatarFrame} ${styles.skeletonAvatarFrame}`}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonAvatar}`} />
              </div>

              <div className={styles.identityMeta}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonName}`} />

                <div className={`${styles.handleRow} ${styles.skeletonHandleRow}`}>
                  <span className={`${styles.skeletonBlock} ${styles.skeletonHandle}`} />
                  <span className={`${styles.skeletonBlock} ${styles.skeletonRoleBadge}`} />
                </div>
              </div>
            </div>

            <div className={`${styles.metaRow} ${styles.skeletonMetaRow}`}>
              <span className={`${styles.skeletonBlock} ${styles.skeletonMetaItem}`} style={{ width: "5.75rem" }} />
              <span className={`${styles.skeletonBlock} ${styles.skeletonMetaItem}`} style={{ width: "7.5rem" }} />
            </div>

            <dl className={styles.statPill}>
              {STAT_LABEL_WIDTHS.map((labelWidth, index) => (
                <div className={styles.statItem} key={index}>
                  <dd className={styles.statValue}>
                    <span className={`${styles.skeletonBlock} ${styles.skeletonStatValue}`} />
                  </dd>
                  <dt className={styles.statLabel}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonStatLabel}`}
                      style={{ width: labelWidth }}
                    />
                  </dt>
                </div>
              ))}
            </dl>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeadingGroup}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonSectionTitle}`} />
                <span className={`${styles.skeletonBlock} ${styles.skeletonSectionMeta}`} />
              </div>

              <div className={styles.activityTabs}>
                {ACTIVITY_TAB_WIDTHS.map((width, index) => (
                  <span className={styles.skeletonTabSlot} key={index}>
                    <span
                      className={`${styles.skeletonBlock} ${styles.skeletonTab}`}
                      style={{ width }}
                    />
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.activityBody}>
              <div className={styles.skeletonActivityChart}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonActivityGrid}`} />
                <div className={styles.skeletonActivityFooter}>
                  <span className={`${styles.skeletonBlock} ${styles.skeletonActivityHint}`} />
                  <div className={styles.skeletonLegend}>
                    {[0, 1, 2, 3, 4].map((swatch) => (
                      <span
                        key={swatch}
                        className={`${styles.skeletonBlock} ${styles.skeletonLegendSwatch}`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <dl className={styles.activitySummaryRow}>
                {METRIC_LABEL_WIDTHS.map((width, index) => (
                  <div key={index}>
                    <dt>
                      <span
                        className={`${styles.skeletonBlock} ${styles.skeletonMetricLabel}`}
                        style={{ width }}
                      />
                    </dt>
                    <dd>
                      <span className={`${styles.skeletonBlock} ${styles.skeletonMetricValue}`} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeadingGroup}>
                <span
                  className={`${styles.skeletonBlock} ${styles.skeletonSectionTitle}`}
                  style={{ width: "5.25rem" }}
                />
                <span
                  className={`${styles.skeletonBlock} ${styles.skeletonSectionMeta}`}
                  style={{ width: "8.75rem" }}
                />
              </div>

              <span className={styles.skeletonSectionLinkSlot}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonSectionLink}`} />
              </span>
            </div>

            <div className={styles.showcaseCard}>
              <ul className={styles.repoGrid}>
                {REPO_PLACEHOLDERS.map((item) => (
                  <li key={item}>
                    <div className={`${styles.repoCard} ${styles.skeletonRepoCard}`}>
                      <div>
                        <div className={styles.repoCardTop}>
                          <span className={`${styles.skeletonBlock} ${styles.skeletonRepoName}`} />
                          <span className={`${styles.skeletonBlock} ${styles.skeletonRepoIcon}`} />
                        </div>
                        <span className={`${styles.skeletonBlock} ${styles.skeletonRepoDesc}`} />
                        <span className={`${styles.skeletonBlock} ${styles.skeletonRepoDescShort}`} />
                      </div>
                      <div className={styles.repoMeta}>
                        <span className={`${styles.skeletonBlock} ${styles.skeletonRepoMetaLang}`} />
                        <span className={`${styles.skeletonBlock} ${styles.skeletonRepoMetaStars}`} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={styles.showcaseFooter}>
                <span className={`${styles.skeletonBlock} ${styles.skeletonShowcasePrompt}`} />
                <span className={`${styles.skeletonBlock} ${styles.skeletonShowcaseBtn}`} />
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
