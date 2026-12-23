/**
 * Pure, deterministic scroll-timeline math for the OpenScore landing film.
 * Reconstructs the 10s v2 film ("The Aperture Pulse") as a single continuous
 * scroll-driven piece where every value is a pure function of p in [0, 1].
 * Zero DOM dependencies so tests can import and verify directly under Node.
 */

export const FILM_PALETTE = {
  paper: "#050705",
  paper2: "#0a0d0b",
  paper3: "#121613",
  rule: "#202421",
  rule2: "#353b36",
  ink: "#edf0ed",
  ink2: "#babfba",
  muted: "#8f9690",
  accent: "#51d05d",
  accentBright: "#7eed84",
  accentInk: "#030b04",
  accentSoft: "#07220d",
  accentLine: "#2d7135",
  bad: "#ff716d",
} as const;

export const FILM_CHAPTERS = [
  { id: "top", index: "00", label: "OpenScore", stop: 0 },
  { id: "workflow", index: "01", label: "Roadmap", stop: 0.21 },
  { id: "integrity", index: "02", label: "Fairness", stop: 0.642 },
  { id: "proof", index: "03", label: "Prove it", stop: 0.785 },
  { id: "access", index: "04", label: "Access", stop: 0.985 },
] as const;

export const FILM_NODES = [
  {
    id: "sign-in",
    step: "01",
    label: "Sign in",
    caption: "Connect GitHub once. Your numeric account ID stays unified across handle renames.",
  },
  {
    id: "submit-pr",
    step: "02",
    label: "Submit PR",
    caption: "Paste any merged public GitHub pull request link to verify authorship and repo ownership.",
  },
  {
    id: "verify",
    step: "03",
    label: "Verify",
    caption: "Server-side checks enforce independent merging and deduplicate each PR globally.",
  },
  {
    id: "rank",
    step: "04",
    label: "Rank",
    caption: "Build one all-time public rank where equal verified work shares the exact same place.",
  },
] as const;

export const FILM_SEALS = [
  {
    id: "self-merge",
    title: "No self-merges",
    sub: "Independent merger",
    tone: "bad" as const,
  },
  {
    id: "dedup",
    title: "One global credit",
    sub: "No duplicate PRs",
    tone: "accent" as const,
  },
  {
    id: "reproducible",
    title: "Reproducible",
    sub: "Versioned & inspectable",
    tone: "accent" as const,
  },
] as const;

export const ROADMAP_NODE_FRACS = [0.2365, 0.5155, 0.7015, 0.8842] as const;

export const TIMELINE = {
  heroRippleEnd: 0.13,
  heroExitStart: 0.065,
  heroExitEnd: 0.145,
  gridToRailStart: 0.08,
  gridToRailEnd: 0.18,

  flowEnterStart: 0.115,
  flowEnterEnd: 0.175,
  beamStart: 0.145,
  beamEnd: 0.49,
  /** Derived directly from ROADMAP_NODE_FRACS so jump links & node states match the SVG tip exactly. */
  nodeHits: [
    0.145 + (0.49 - 0.145) * 0.2365,
    0.145 + (0.49 - 0.145) * 0.5155,
    0.145 + (0.49 - 0.145) * 0.7015,
    0.145 + (0.49 - 0.145) * 0.8842,
  ] as const,
  flowExitStart: 0.492,
  flowExitEnd: 0.535,

  railToRuleStart: 0.485,
  railToRuleEnd: 0.545,
  fairEnterStart: 0.515,
  fairEnterEnd: 0.558,
  dividerDrawStart: 0.525,
  dividerDrawEnd: 0.578,
  sealStarts: [0.54, 0.572, 0.602] as const,
  sealDuration: 0.045,
  anticipateStart: 0.648,
  anticipateEnd: 0.672,

  phosphorOpenStart: 0.67,
  phosphorOpenEnd: 0.74,
  shipInStart: 0.692,
  shipInEnd: 0.735,
  proveInStart: 0.722,
  proveInEnd: 0.762,
  proofRuleStart: 0.732,
  proofRuleEnd: 0.775,
  proofWaveStart: 0.682,
  proofWaveEnd: 0.835,

  obsidianOpenStart: 0.82,
  obsidianOpenEnd: 0.892,
  finaleEnterStart: 0.85,
  finaleEnterEnd: 0.918,
  halftoneAssembleStart: 0.84,
  halftoneAssembleEnd: 0.945,
  halftoneInteractiveAt: 0.92,
} as const;

export function clamp(x: number, min = 0, max = 1): number {
  return x < min ? min : x > max ? max : x;
}

export function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * u;
}

/** Normalized segment progress in [0, 1] between [start, end]. */
export function seg(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp((p - start) / (end - start), 0, 1);
}

export function easeOutCubic(x: number): number {
  const u = clamp(x);
  return 1 - Math.pow(1 - u, 3);
}

export function easeOutExpo(x: number): number {
  const u = clamp(x);
  return u === 1 ? 1 : 1 - Math.pow(2, -10 * u);
}

export function easeInOutCubic(x: number): number {
  const u = clamp(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/** Mild damped overshoot curve (closed-form, pure function of u in [0, 1]). */
export function easeOutBack(x: number, strength = 1.15): number {
  const u = clamp(x);
  const c3 = strength + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + strength * Math.pow(u - 1, 2);
}

/** Deterministic PRNG matching the film grain tile seed. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((ch) => ch + ch).join("") : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  u: number
): string {
  const k = clamp(u);
  return `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
}

/** Coverage-true halftone dot radius for cell alpha coverage in [0, 1]. */
export function halftoneDotRadius(coverage: number, gap: number, scale = 0.52): number {
  return Math.sqrt(clamp(coverage)) * gap * scale;
}

export type FlowWindowPose = {
  /** Signed distance from the currently focused step (0 = active, -1 = completed behind, +1 = queued ahead). */
  offset: number;
  opacity: number;
  translateY: number;
  translateZ: number;
  scale: number;
  rotateX: number;
  zIndex: number;
  activeGlow: number;
};

export type FlowTheaterState = {
  /** Normalized progress along the entire winding roadmap curve (0..1). */
  pathProgress: number;
  /** Continuous step coordinate in [0, 3]. */
  stepFloat: number;
  activeStep: number;
  /** Per-milestone reveal/illumination progress in [0, 1]. */
  nodeReveals: [number, number, number, number];
  /** Per-milestone ripple halo progress in [0, 1]. */
  nodePulses: [number, number, number, number];
  /** Window 01: handle rename morph progress (0 = old handle, 1 = renamed handle unified). */
  idMorph: number;
  /** Window 02: PR URL typewriter progress (0..1) and tab reveal (0..1). */
  urlType: number;
  inspectPress: number;
  tabsReveal: number;
  /** Window 03: scanline vertical sweep (0..1) and per-gate pass progress. */
  scanlineY: number;
  gatePasses: [number, number, number, number];
  passedCount: number;
  /** Window 04: league bar fill (0..1) and shared #1 tie-badge lock (0..1). */
  leagueBars: number;
  tieLock: number;
  /** Kept for compatibility with pure state consumers. */
  windows: [FlowWindowPose, FlowWindowPose, FlowWindowPose, FlowWindowPose];
};

export type FilmState = {
  p: number;
  activeChapterIndex: number;
  /** "accent" while the full-bleed phosphor aperture covers the top navigation bar. */
  headerPolarity: "dark" | "accent";
  /** True while an expanding circle crosses the header bar so its opaque bg stays hidden. */
  headerTransition: boolean;

  // Chapter 0: Ledger identity
  heroOpacity: number;
  heroShiftY: number;
  heroWaveNorm: number; // 0 -> 1 outer radial tile wave progress
  heroGridCollapse: number; // 0 -> 1 tiles converging inward to form the rail
  heroForkSplit: number; // 1 -> 0 arms converging together subtly on initial scroll
  heroInteractive: boolean;

  // Chapter 1: 4-window verification theater
  flowOpacity: number;
  flowShiftY: number;
  beamProgress: number; // 0 -> 1 across step 01 -> step 04
  nodeActivations: [number, number, number, number];
  nodeHalos: [number, number, number, number]; // 0..1 ring pulse progress
  activeNodeIndex: number;
  nodesRetract: number; // 0 -> 1 windows fold up into the rising rule
  flowTheater: FlowTheaterState;

  // Chapter 2: Fairness hairline rule & 3 uniform seals
  railToRule: number; // 0 = rail height, 1 = hairline header rule
  fairOpacity: number;
  fairShiftY: number;
  fairRuleScaleX: number;
  dividerDraw: number;
  sealDraws: [number, number, number];
  sealReveals: [number, number, number];
  centerSealPulse: number; // anticipation scale before rupture

  // Chapter 2 -> 3: Phosphor circular aperture
  phosphorAperture: number; // 0..1 normalized radius from (1x) seal center
  proofWaveNorm: number; // 0..1 subtle halftone ring inside green field
  shipOpacity: number;
  shipScale: number;
  shipShiftY: number;
  proveOpacity: number;
  proveScale: number;
  proveShiftY: number;
  proofRuleScaleX: number;
  proofMetaOpacity: number;

  // Chapter 3 -> 4: Obsidian circular aperture & halftone finale
  obsidianAperture: number; // 0..1 normalized radius from [Prove it.] center
  finaleOpacity: number;
  finaleShiftY: number;
  halftoneAssemble: number; // 0..1 dots converging from shock ring to wordmark
  halftoneInteractive: boolean;
  grainAlpha: number;
};

export function computeFilmState(rawProgress: number): FilmState {
  const p = clamp(rawProgress, 0, 1);

  // Chapter 0
  const heroExit = easeInOutCubic(seg(p, TIMELINE.heroExitStart, TIMELINE.heroExitEnd));
  const heroOpacity = 1 - heroExit;
  const heroShiftY = -heroExit * 44;
  const heroWaveNorm = easeOutExpo(seg(p, 0, TIMELINE.heroRippleEnd));
  const heroGridCollapse = easeInOutCubic(seg(p, TIMELINE.gridToRailStart, TIMELINE.gridToRailEnd));
  const heroForkSplit = 1 - easeOutCubic(seg(p, 0, 0.06));
  const heroInteractive = p < 0.11;

  // Chapter 1
  const flowEnter = easeOutExpo(seg(p, TIMELINE.flowEnterStart, TIMELINE.flowEnterEnd));
  const flowExit = easeInOutCubic(seg(p, TIMELINE.flowExitStart, TIMELINE.flowExitEnd));
  const flowOpacity = flowEnter * (1 - flowExit);
  const flowShiftY = (1 - flowEnter) * 28 - flowExit * 24;
  const beamProgress = easeInOutCubic(seg(p, TIMELINE.beamStart, TIMELINE.beamEnd));
  const nodesRetract = easeInOutCubic(seg(p, TIMELINE.railToRuleStart, TIMELINE.railToRuleEnd));

  const nodeActivations = TIMELINE.nodeHits.map((hit) =>
    easeOutBack(seg(p, hit - 0.008, hit + 0.045), 0.9)
  ) as [number, number, number, number];
  const nodeHalos = TIMELINE.nodeHits.map((hit) =>
    seg(p, hit, hit + 0.065)
  ) as [number, number, number, number];

  let activeNodeIndex = 0;
  for (let i = 0; i < TIMELINE.nodeHits.length; i += 1) {
    if (p >= TIMELINE.nodeHits[i] - 0.01) activeNodeIndex = i;
  }

  // Chapter 2
  const railToRule = easeInOutCubic(seg(p, TIMELINE.railToRuleStart, TIMELINE.railToRuleEnd));
  const fairEnter = easeOutExpo(seg(p, TIMELINE.fairEnterStart, TIMELINE.fairEnterEnd));
  const fairFadeBehind = p >= TIMELINE.phosphorOpenEnd ? 0 : 1;
  const fairOpacity = fairEnter * fairFadeBehind;
  const fairShiftY = (1 - fairEnter) * 26;
  const fairRuleScaleX = easeOutExpo(seg(p, TIMELINE.fairEnterStart, TIMELINE.fairEnterEnd + 0.02));
  const dividerDraw = easeOutCubic(seg(p, TIMELINE.dividerDrawStart, TIMELINE.dividerDrawEnd));

  const sealDraws = TIMELINE.sealStarts.map((start) =>
    easeOutCubic(seg(p, start, start + TIMELINE.sealDuration))
  ) as [number, number, number];
  const sealReveals = TIMELINE.sealStarts.map((start) =>
    easeOutExpo(seg(p, start, start + TIMELINE.sealDuration * 0.9))
  ) as [number, number, number];

  const antIn = easeInOutCubic(seg(p, TIMELINE.anticipateStart, TIMELINE.anticipateEnd));
  const centerSealPulse = 1 + Math.sin(antIn * Math.PI * 0.5) * 0.16;

  // Chapter 3: Phosphor aperture
  const phosphorAperture = easeInOutCubic(seg(p, TIMELINE.phosphorOpenStart, TIMELINE.phosphorOpenEnd));
  const proofWaveNorm = easeOutExpo(seg(p, TIMELINE.proofWaveStart, TIMELINE.proofWaveEnd));
  const shipU = seg(p, TIMELINE.shipInStart, TIMELINE.shipInEnd);
  const proveU = seg(p, TIMELINE.proveInStart, TIMELINE.proveInEnd);
  const proveEase = easeOutBack(proveU, 0.85);
  const shipOpacity = easeOutCubic(shipU);
  const shipScale = lerp(1.08, 1, easeOutExpo(shipU));
  const shipShiftY = lerp(24, -18, easeInOutCubic(proveU));
  const proveOpacity = clamp(proveU * 1.6);
  const proveScale = lerp(0.88, 1, proveEase);
  const proveShiftY = lerp(34, 0, proveEase);
  const proofRuleScaleX = easeOutExpo(seg(p, TIMELINE.proofRuleStart, TIMELINE.proofRuleEnd));
  const proofMetaOpacity = easeOutCubic(seg(p, TIMELINE.proofRuleStart + 0.015, TIMELINE.proofRuleEnd + 0.02));

  // Chapter 4: Obsidian aperture & halftone wordmark finale
  const obsidianAperture = easeInOutCubic(seg(p, TIMELINE.obsidianOpenStart, TIMELINE.obsidianOpenEnd));
  const finaleEnter = easeOutExpo(seg(p, TIMELINE.finaleEnterStart, TIMELINE.finaleEnterEnd));
  const finaleOpacity = finaleEnter;
  const finaleShiftY = (1 - finaleEnter) * 32;
  const halftoneAssemble = easeOutExpo(seg(p, TIMELINE.halftoneAssembleStart, TIMELINE.halftoneAssembleEnd));
  const halftoneInteractive = p >= TIMELINE.halftoneInteractiveAt;

  // Flip header polarity once the phosphor flood sweeps across the top edge and back on obsidian flood.
  // headerTransition is true strictly while an aperture circle is crossing the top nav bar.
  const headerPolarity: "dark" | "accent" =
    phosphorAperture > 0.78 && obsidianAperture < 0.22 ? "accent" : "dark";
  const headerTransition =
    (phosphorAperture > 0.05 && phosphorAperture < 0.98) ||
    (obsidianAperture > 0.02 && obsidianAperture < 0.96);

  const grainAlpha = headerPolarity === "accent" ? 0.032 : 0.022;

  let activeChapterIndex = 0;
  if (p >= 0.84) activeChapterIndex = 4;
  else if (p >= 0.675) activeChapterIndex = 3;
  else if (p >= 0.51) activeChapterIndex = 2;
  else if (p >= 0.13) activeChapterIndex = 1;

  // Seamless winding S-curve roadmap state: linear path progress keeps the camera & every node
  // locked 1:1 to the glowing SVG ribbon tip (no premature/late triggers across the curl loop).
  const pathProgress = seg(p, TIMELINE.beamStart, TIMELINE.beamEnd);

  // Continuous step index in [0, 3] interpolated strictly across the measured node arc fractions
  let stepFloat = 0;
  if (pathProgress >= ROADMAP_NODE_FRACS[3]) {
    stepFloat = 3;
  } else if (pathProgress <= ROADMAP_NODE_FRACS[0]) {
    stepFloat = 0;
  } else {
    for (let i = 0; i < 3; i += 1) {
      if (pathProgress >= ROADMAP_NODE_FRACS[i] && pathProgress <= ROADMAP_NODE_FRACS[i + 1]) {
        stepFloat = i + (pathProgress - ROADMAP_NODE_FRACS[i]) / (ROADMAP_NODE_FRACS[i + 1] - ROADMAP_NODE_FRACS[i]);
        break;
      }
    }
  }
  const activeStep = Math.round(stepFloat);

  // Each node & screen begins fading in slightly before the ribbon tip touches it and hits 1.0 right on contact
  const nodeReveals = ROADMAP_NODE_FRACS.map((frac) =>
    easeOutCubic(clamp((pathProgress - (frac - 0.085)) / 0.085))
  ) as [number, number, number, number];
  const nodePulses = ROADMAP_NODE_FRACS.map((frac) =>
    clamp((pathProgress - (frac - 0.015)) / 0.095)
  ) as [number, number, number, number];

  const windows = [0, 1, 2, 3].map((idx): FlowWindowPose => ({
    offset: idx - stepFloat,
    opacity: nodeReveals[idx],
    translateY: (1 - nodeReveals[idx]) * 18,
    translateZ: 0,
    scale: lerp(0.95, 1, nodeReveals[idx]),
    rotateX: 0,
    zIndex: idx + 1,
    activeGlow: idx === activeStep ? 1 : 0,
  })) as [FlowWindowPose, FlowWindowPose, FlowWindowPose, FlowWindowPose];

  // Internal micro-animations keyed directly to pathProgress while each node is dead-center on screen!
  const idMorph = easeInOutCubic(seg(pathProgress, 0.21, 0.36));
  const urlType = easeOutCubic(seg(pathProgress, 0.45, 0.56));
  const inspectPress = Math.sin(seg(pathProgress, 0.56, 0.60) * Math.PI);
  const tabsReveal = easeOutExpo(seg(pathProgress, 0.50, 0.61));
  const scanlineY = easeInOutCubic(seg(pathProgress, 0.64, 0.80));
  const gateThresholds = [0.16, 0.38, 0.62, 0.84] as const;
  const gatePasses = gateThresholds.map((th) =>
    easeOutCubic(clamp((scanlineY - th + 0.08) / 0.14))
  ) as [number, number, number, number];
  const passedCount = gatePasses.reduce((sum, v) => sum + (v >= 0.75 ? 1 : 0), 0);
  const leagueBars = easeOutExpo(seg(pathProgress, 0.82, 0.94));
  const tieLock = easeOutBack(seg(pathProgress, 0.88, 0.97), 1.0);

  const flowTheater: FlowTheaterState = {
    pathProgress,
    stepFloat,
    activeStep,
    nodeReveals,
    nodePulses,
    windows,
    idMorph,
    urlType,
    inspectPress,
    tabsReveal,
    scanlineY,
    gatePasses,
    passedCount,
    leagueBars,
    tieLock,
  };

  return {
    p,
    activeChapterIndex,
    headerPolarity,
    headerTransition,
    heroOpacity,
    heroShiftY,
    heroWaveNorm,
    heroGridCollapse,
    heroForkSplit,
    heroInteractive,
    flowOpacity,
    flowShiftY,
    beamProgress,
    nodeActivations,
    nodeHalos,
    activeNodeIndex,
    nodesRetract,
    flowTheater,
    railToRule,
    fairOpacity,
    fairShiftY,
    fairRuleScaleX,
    dividerDraw,
    sealDraws,
    sealReveals,
    centerSealPulse,
    phosphorAperture,
    proofWaveNorm,
    shipOpacity,
    shipScale,
    shipShiftY,
    proveOpacity,
    proveScale,
    proveShiftY,
    proofRuleScaleX,
    proofMetaOpacity,
    obsidianAperture,
    finaleOpacity,
    finaleShiftY,
    halftoneAssemble,
    halftoneInteractive,
    grainAlpha,
  };
}
