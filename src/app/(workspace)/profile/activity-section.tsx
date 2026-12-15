"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { ExternalLinkIcon } from "@/components/icons";
import ContributionSkyline, { type ContributionDay } from "@/components/ui/contribution-skyline";
import type { GitHubContributions } from "@/lib/auth/github";
import type { ProfileActivitySummary, WeeklyBucket } from "@/lib/auth/profile-stats";
import {
  computeWeeklyBarDelayMs,
  EXIT_UNMOUNT_MS,
  resolveHeightTransitionSpec,
  resolveSkylineTargetView,
  shouldLockViewportHeight,
  WEEKLY_SETTLE_MS,
  type ActivityMode,
  type LayerPhase,
  type SkylineView,
} from "./activity-transition";
import styles from "./profile.module.css";

const ACTIVITY_TABS = [
  ["daily", "Daily"],
  ["weekly", "Weekly"],
  ["3d", "3D Skyline"],
] as const satisfies ReadonlyArray<readonly [ActivityMode, string]>;

const weekDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function formatWeekDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!match) return date;
  return weekDateFormatter.format(Date.UTC(+match[1], +match[2] - 1, +match[3]));
}

function WeeklyActivityBars({
  weekly,
  phase,
}: {
  weekly: WeeklyBucket[];
  phase: LayerPhase;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxCount = useMemo(
    () => weekly.reduce((max, bucket) => Math.max(max, bucket.count), 0),
    [weekly],
  );

  const monthLabels = useMemo(() => {
    const labels: string[] = [];
    let prevMonth = "";
    for (const bucket of weekly) {
      const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(bucket.firstDay);
      if (!match) continue;
      const month = monthFormatter.format(Date.UTC(+match[1], +match[2] - 1, +match[3]));
      if (month !== prevMonth) {
        labels.push(month);
        prevMonth = month;
      }
    }
    return labels.slice(-12);
  }, [weekly]);

  const activeBucket = activeIndex !== null ? weekly[activeIndex] : null;

  return (
    <div className={styles.weeklyPanel} data-phase={phase}>
      <div className={styles.weeklyReadout} aria-live="polite">
        {activeBucket ? (
          <span>
            <strong>
              {activeBucket.count.toLocaleString("en-US")}{" "}
              {activeBucket.count === 1 ? "contribution" : "contributions"}
            </strong>{" "}
            during {formatWeekDate(activeBucket.firstDay)} to {formatWeekDate(activeBucket.lastDay)}
          </span>
        ) : (
          <span>Hover or select a week to inspect weekly totals</span>
        )}
        <span>Peak week: {maxCount.toLocaleString("en-US")}</span>
      </div>

      <div className={styles.weeklyBars} role="group" aria-label="Weekly contribution bars">
        {weekly.map((bucket, index) => {
          const ratio = maxCount > 0 ? bucket.count / maxCount : 0;
          const heightPct = bucket.count > 0 ? Math.max(12, Math.round(ratio * 100)) : 4;
          const background =
            bucket.count <= 0
              ? "var(--color-heat-0)"
              : ratio >= 0.75
                ? "var(--color-heat-4)"
                : ratio >= 0.45
                  ? "var(--color-heat-3)"
                  : ratio >= 0.2
                    ? "var(--color-heat-2)"
                    : "var(--color-heat-1)";
          const delayMs = computeWeeklyBarDelayMs(index, weekly.length);

          return (
            <button
              key={bucket.firstDay}
              type="button"
              className={styles.weeklyBarBtn}
              data-active={activeIndex === index}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              onClick={() => setActiveIndex((current) => (current === index ? null : index))}
              aria-label={`${bucket.count} contributions week of ${formatWeekDate(bucket.firstDay)}`}
            >
              <span
                className={styles.weeklyBarFill}
                style={
                  {
                    height: `${heightPct}%`,
                    background,
                    "--bar-delay": `${delayMs}ms`,
                  } as CSSProperties
                }
              />
            </button>
          );
        })}
      </div>

      <div className={styles.weeklyMonths} aria-hidden="true">
        {monthLabels.map((label, idx) => (
          <span key={`${label}-${idx}`}>{label}</span>
        ))}
      </div>
    </div>
  );
}

type PendingTransition = {
  startHeight: number;
  toMode: ActivityMode;
  isCross: boolean;
  wasFreshMount: boolean;
};

/** Contribution activity section with smooth transitions across Daily, Weekly, and 3D Skyline views. */
export function ProfileActivitySection({
  githubUrl,
  contributions,
  activitySummary,
  calendarDays,
  lastDate,
}: {
  githubUrl: string;
  contributions: GitHubContributions | null;
  activitySummary: ProfileActivitySummary | null;
  calendarDays: ContributionDay[];
  lastDate: string | undefined;
}) {
  const [activityMode, setActivityMode] = useState<ActivityMode>("daily");
  const [skylineView, setSkylineView] = useState<SkylineView>("2d");
  const [mountedLayers, setMountedLayers] = useState({ skyline: true, weekly: false });
  const [skylinePhase, setSkylinePhase] = useState<LayerPhase>("active");
  const [weeklyPhase, setWeeklyPhase] = useState<LayerPhase>("active");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const tabsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const tabButtonRefs = useRef<Partial<Record<ActivityMode, HTMLButtonElement | null>>>({});

  const viewportRef = useRef<HTMLDivElement>(null);
  const skylineLayerRef = useRef<HTMLDivElement>(null);
  const weeklyLayerRef = useRef<HTMLDivElement>(null);

  const transitionRef = useRef<PendingTransition | null>(null);
  const heightLockedRef = useRef(false);
  const rafRef = useRef(0);
  const exitTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const heightTimerRef = useRef<number | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (heightTimerRef.current !== null) {
      window.clearTimeout(heightTimerRef.current);
      heightTimerRef.current = null;
    }
  }, []);

  const positionTabIndicator = useCallback((mode: ActivityMode) => {
    const tabs = tabsRef.current;
    const indicator = indicatorRef.current;
    const activeButton = tabButtonRefs.current[mode];
    if (!tabs || !indicator || !activeButton) return;

    indicator.style.transform = `translateX(${activeButton.offsetLeft}px) scaleX(${activeButton.offsetWidth})`;

    if (indicator.dataset.ready !== "true") {
      void indicator.offsetWidth;
      indicator.dataset.ready = "true";
      tabs.dataset.hasIndicator = "true";
    }
  }, []);

  useLayoutEffect(() => {
    if (!contributions) return;
    positionTabIndicator(activityMode);
  }, [activityMode, contributions, positionTabIndicator]);

  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs || !contributions || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      positionTabIndicator(activityMode);
    });
    ro.observe(tabs);
    return () => ro.disconnect();
  }, [activityMode, contributions, positionTabIndicator]);

  const handleSelectMode = useCallback(
    (nextMode: ActivityMode) => {
      if (nextMode === activityMode) return;
      clearPendingTimers();

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduced) {
        heightLockedRef.current = false;
        transitionRef.current = null;
        if (viewportRef.current) {
          viewportRef.current.style.transition = "";
          viewportRef.current.style.height = "";
        }
        setActivityMode(nextMode);
        setSkylineView(nextMode === "3d" ? "3d" : "2d");
        setMountedLayers({
          skyline: nextMode !== "weekly",
          weekly: nextMode === "weekly",
        });
        setSkylinePhase("active");
        setWeeklyPhase("active");
        setIsTransitioning(false);
        return;
      }

      if (!shouldLockViewportHeight(activityMode, nextMode, heightLockedRef.current)) {
        transitionRef.current = null;
        setActivityMode(nextMode);
        setSkylineView(resolveSkylineTargetView(nextMode, skylineView));
        setIsTransitioning(false);
        return;
      }

      const startHeight = viewportRef.current?.getBoundingClientRect().height ?? 0;
      const toWeekly = nextMode === "weekly";
      const targetAlreadyMounted = toWeekly ? mountedLayers.weekly : mountedLayers.skyline;
      const isCross = toWeekly ? mountedLayers.skyline : mountedLayers.weekly;

      transitionRef.current = {
        startHeight,
        toMode: nextMode,
        isCross,
        wasFreshMount: !targetAlreadyMounted,
      };
      heightLockedRef.current = true;

      setActivityMode(nextMode);
      setSkylineView(resolveSkylineTargetView(nextMode, skylineView));
      setMountedLayers({
        skyline: !toWeekly || mountedLayers.skyline,
        weekly: toWeekly || mountedLayers.weekly,
      });

      if (!targetAlreadyMounted) {
        if (toWeekly) setWeeklyPhase("entering");
        else setSkylinePhase("entering");
      }

      setIsTransitioning(true);
    },
    [activityMode, clearPendingTimers, mountedLayers.skyline, mountedLayers.weekly, skylineView],
  );

  useLayoutEffect(() => {
    const transition = transitionRef.current;
    const viewport = viewportRef.current;
    if (!transition || !viewport) return;

    viewport.style.transition = "none";
    viewport.style.height = `${transition.startHeight}px`;
  }, [activityMode]);

  useEffect(() => {
    const transition = transitionRef.current;
    const viewport = viewportRef.current;
    if (!transition || !viewport) return;

    const { startHeight, toMode, isCross, wasFreshMount } = transition;
    let targetHeight = startHeight;

    if (toMode === "weekly") {
      targetHeight = weeklyLayerRef.current?.offsetHeight ?? startHeight;
    } else {
      const skylineEl = skylineLayerRef.current;
      if (skylineEl) {
        const stageEl = skylineEl.querySelector<HTMLElement>("[data-skyline-stage]");
        const stageH =
          toMode === "3d"
            ? Number(stageEl?.dataset.h3)
            : Number(stageEl?.dataset.h2);
        if (stageEl && Number.isFinite(stageH) && stageH > 0) {
          const chromeHeight = skylineEl.offsetHeight - stageEl.offsetHeight;
          targetHeight = Math.ceil(stageH + chromeHeight);
        } else {
          targetHeight = skylineEl.offsetHeight;
        }
      }
    }

    const { durationMs, easing } = resolveHeightTransitionSpec(startHeight, targetHeight, toMode);

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      void viewport.getBoundingClientRect();
      viewport.style.transition = `height ${durationMs}ms ${easing}`;
      viewport.style.height = `${targetHeight}px`;

      if (toMode === "weekly") {
        setWeeklyPhase(wasFreshMount ? "entering-active" : "active");
        setSkylinePhase("exiting");
      } else {
        setSkylinePhase("active");
        setWeeklyPhase("exiting");
      }
    });

    if (toMode === "weekly" && wasFreshMount) {
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        setWeeklyPhase("active");
      }, WEEKLY_SETTLE_MS);
    }

    if (isCross) {
      exitTimerRef.current = window.setTimeout(() => {
        exitTimerRef.current = null;
        setMountedLayers({
          skyline: toMode !== "weekly",
          weekly: toMode === "weekly",
        });
      }, EXIT_UNMOUNT_MS);
    }

    heightTimerRef.current = window.setTimeout(() => {
      heightTimerRef.current = null;
      heightLockedRef.current = false;
      transitionRef.current = null;
      viewport.style.transition = "";
      viewport.style.height = "";
      setIsTransitioning(false);
    }, durationMs + 40);

    return () => {
      clearPendingTimers();
    };
  }, [activityMode, clearPendingTimers]);

  const breakdownMetrics = contributions
    ? ([
        ["Commits", contributions.totalCommitContributions],
        ["Pull requests", contributions.totalPullRequestContributions],
        ["Issues", contributions.totalIssueContributions],
        ["Reviews", contributions.totalPullRequestReviewContributions],
      ] as const)
    : null;

  return (
    <section className={styles.section} aria-labelledby="activity-heading">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionHeadingGroup}>
          <h2 className={styles.sectionTitle} id="activity-heading">
            Contribution activity
          </h2>
          {activitySummary && (
            <span className={styles.sectionMeta}>
              {activitySummary.total.toLocaleString("en-US")}{" "}
              {activitySummary.total === 1 ? "contribution" : "contributions"} in the past year
            </span>
          )}
        </div>

        {contributions && (
          <div
            ref={tabsRef}
            className={styles.activityTabs}
            role="group"
            aria-label="Activity view"
          >
            {ACTIVITY_TABS.map(([mode, label]) => (
              <button
                key={mode}
                ref={(el) => {
                  tabButtonRefs.current[mode] = el;
                }}
                type="button"
                className={styles.activityTab}
                aria-pressed={activityMode === mode}
                onClick={() => handleSelectMode(mode)}
              >
                {label}
              </button>
            ))}
            <span ref={indicatorRef} className={styles.activityTabIndicator} aria-hidden="true" />
          </div>
        )}
      </div>

      {contributions && activitySummary ? (
        <div className={styles.activityBody}>
          <div
            ref={viewportRef}
            className={styles.activityViewport}
            data-transitioning={isTransitioning}
            data-js-active={isTransitioning ? "true" : undefined}
            data-clip={mountedLayers.skyline && mountedLayers.weekly}
          >
            {mountedLayers.skyline && (
              <div
                ref={skylineLayerRef}
                className={styles.activityLayer}
                data-phase={skylinePhase}
                aria-hidden={activityMode === "weekly"}
                inert={activityMode === "weekly" || undefined}
              >
                <ContributionSkyline
                  data={calendarDays}
                  endDate={lastDate}
                  view={skylineView}
                  defaultView="2d"
                  palette="github"
                  embedded
                  borderless
                  cellShape="dot"
                  monthPosition="bottom"
                  showWeekdays={false}
                  showToggle={false}
                  showStats={false}
                  title={null}
                />
              </div>
            )}

            {mountedLayers.weekly && (
              <div
                ref={weeklyLayerRef}
                className={styles.activityLayer}
                data-phase={weeklyPhase}
                aria-hidden={activityMode !== "weekly"}
                inert={activityMode !== "weekly" || undefined}
              >
                <WeeklyActivityBars weekly={activitySummary.weekly} phase={weeklyPhase} />
              </div>
            )}
          </div>

          {breakdownMetrics && (
            <dl className={styles.activitySummaryRow} aria-label="Contribution breakdown">
              {breakdownMetrics.map(([label, count]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{count.toLocaleString("en-US")}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ) : (
        <div className={styles.activityNotice} role="alert">
          <span>GitHub contribution data is temporarily unavailable.</span>
          <a
            className={styles.sectionLink}
            href={`${githubUrl}#year-list-container`}
            rel="noreferrer"
          >
            <span>View contributions on GitHub</span>
            <ExternalLinkIcon />
          </a>
        </div>
      )}
    </section>
  );
}
