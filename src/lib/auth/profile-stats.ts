import type { GitHubContributions } from "./github";

export type WeeklyBucket = {
  firstDay: string;
  lastDay: string;
  count: number;
};

export type ProfileActivitySummary = {
  total: number;
  busiestCount: number;
  busiestDate: string | null;
  longestStreakDays: number;
  currentStreakDays: number;
  weekly: WeeklyBucket[];
};

/** Summarize total activity, daily streaks, and weekly buckets from GitHub calendar weeks. */
export function summarizeContributionActivity(contributions: GitHubContributions): ProfileActivitySummary {
  const days = contributions.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
  let total = 0;
  let busiestCount = 0;
  let busiestDate: string | null = null;
  let run = 0;
  let longestStreakDays = 0;

  for (const day of days) {
    const count = Number.isFinite(day.contributionCount) && day.contributionCount > 0 ? day.contributionCount : 0;
    total += count;
    if (count > busiestCount) {
      busiestCount = count;
      busiestDate = day.date;
    }
    if (count > 0) {
      run += 1;
      if (run > longestStreakDays) longestStreakDays = run;
    } else {
      run = 0;
    }
  }

  let index = days.length - 1;
  if (index >= 0 && days[index].contributionCount <= 0) index -= 1;
  let currentStreakDays = 0;
  while (index >= 0 && days[index].contributionCount > 0) {
    currentStreakDays += 1;
    index -= 1;
  }

  const weekly = contributions.contributionCalendar.weeks.map((week) => {
    const weekDays = week.contributionDays;
    const count = weekDays.reduce(
      (sum, day) => sum + (Number.isFinite(day.contributionCount) && day.contributionCount > 0 ? day.contributionCount : 0),
      0,
    );
    return {
      firstDay: weekDays[0]?.date ?? week.firstDay,
      lastDay: weekDays.at(-1)?.date ?? week.firstDay,
      count,
    };
  });

  return {
    total: contributions.contributionCalendar.totalContributions || total,
    busiestCount,
    busiestDate,
    longestStreakDays,
    currentStreakDays,
    weekly,
  };
}
