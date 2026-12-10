export type ActivityMode = "daily" | "weekly" | "3d";
export type SkylineView = "2d" | "3d";
export type LayerPhase = "entering" | "entering-active" | "active" | "exiting";

export const EXIT_UNMOUNT_MS = 280;
export const WEEKLY_SETTLE_MS = 540;

/** Map an activity mode to whether it renders via the canvas skyline or the weekly bar chart. */
export function isWeeklyMode(mode: ActivityMode): boolean {
  return mode === "weekly";
}

/** Decide whether switching modes needs an outer height transition or can defer to ContributionSkyline's own stage morph. */
export function shouldLockViewportHeight(
  fromMode: ActivityMode,
  toMode: ActivityMode,
  alreadyLocked: boolean,
): boolean {
  if (alreadyLocked) return true;
  return fromMode === "weekly" || toMode === "weekly";
}

/** Preserve the active 2D/3D skyline view while exiting to weekly so interrupted exits reverse seamlessly. */
export function resolveSkylineTargetView(
  toMode: ActivityMode,
  currentSkylineView: SkylineView,
): SkylineView {
  if (toMode === "weekly") return currentSkylineView;
  return toMode === "3d" ? "3d" : "2d";
}

/** Choose container height transition timing to match ContributionSkyline's 3D rise or a crisp panel ease. */
export function resolveHeightTransitionSpec(
  fromHeight: number,
  toHeight: number,
  toMode: ActivityMode,
): { durationMs: number; easing: string } {
  if (toMode === "3d") {
    return {
      durationMs: 1300,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    };
  }
  const delta = Math.abs(toHeight - fromHeight);
  return {
    durationMs: delta > 120 ? 460 : 400,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
  };
}

/** Spread weekly bar entrance delays left-to-right across the year (0–150ms) to echo the skyline wave. */
export function computeWeeklyBarDelayMs(index: number, totalBars: number): number {
  if (totalBars <= 1 || index <= 0) return 0;
  const clamped = Math.min(index, totalBars - 1);
  return Math.round((clamped / (totalBars - 1)) * 150);
}
