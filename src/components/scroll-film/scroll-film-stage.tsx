"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  GitHubIcon,
  MergeForkIcon,
  MouseScrollIcon,
  PullRequestIcon,
  CheckShieldIcon,
} from "@/components/icons";
import {
  FILM_CHAPTERS,
  FILM_NODES,
  FILM_PALETTE,
  FILM_SEALS,
  clamp,
  computeFilmState,
  easeInOutCubic,
  halftoneDotRadius,
  hexToRgb,
  lerp,
  mixRgb,
  mulberry32,
  type FilmState,
} from "./film-math";
import styles from "./scroll-film.module.css";

type Point = { x: number; y: number };
type RectBox = { left: number; right: number; top: number; bottom: number; cx: number; cy: number; width: number };

type ScrollFilmStageProps = {
  heroCta: ReactNode;
  finaleCta: ReactNode;
  authConfigured: boolean;
  repoUrl: string;
};

type HalftoneDot = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  distNorm: number;
  angle: number;
  seedOffset: number;
};

type TileHover = { key: string; col: number; row: number; strength: number; born: number };

const RGB_DOT_REST = hexToRgb("#366640");
const RGB_DOT_BRIGHT = hexToRgb(FILM_PALETTE.accentBright);
const RGB_DOT_ACCENT = hexToRgb(FILM_PALETTE.accent);

function buildGrainTile(): HTMLCanvasElement {
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 256;
  const gx = tile.getContext("2d");
  if (!gx) return tile;
  const id = gx.createImageData(256, 256);
  const rng = mulberry32(88421);
  for (let i = 0; i < id.data.length; i += 4) {
    const v = rng() * 255;
    id.data[i] = v;
    id.data[i + 1] = v;
    id.data[i + 2] = v;
    id.data[i + 3] = rng() < 0.5 ? 0 : 255;
  }
  gx.putImageData(id, 0, 0);
  return tile;
}

function buildHalftoneDots(width: number, height: number, fontFamily: string): HalftoneDot[] {
  const mobile = width < 768;
  const gap = mobile ? 5 : width < 1200 ? 7 : 9;
  const maskW = Math.max(1, Math.round(width));
  const maskH = Math.max(1, Math.round(Math.min(height * 0.42, mobile ? 185 : 320)));
  const mask = document.createElement("canvas");
  mask.width = maskW;
  mask.height = maskH;
  const mx = mask.getContext("2d", { willReadFrequently: true });
  if (!mx) return [];

  const word = "openscore";
  const resolved = fontFamily && !fontFamily.includes("var(") ? fontFamily : "system-ui, sans-serif";
  mx.letterSpacing = "-0.048em";
  mx.font = `800 100px ${resolved}`;
  const measured = mx.measureText(word).width || 600;
  const targetWidth = mobile ? maskW * 0.90 : Math.min(maskW * 0.78, 1280);
  const maxFitByH = maskH * 0.86;
  const fit = Math.min((targetWidth / measured) * 100, maxFitByH);
  mx.font = `800 ${fit}px ${resolved}`;
  const box = mx.measureText(word);
  const desc = box.actualBoundingBoxDescent || fit * 0.22;
  const lb = box.actualBoundingBoxLeft || 0;
  const vw = (box.actualBoundingBoxRight || box.width) + lb;
  const bottomPad = mobile ? 20 : Math.max(30, Math.round(maskH * 0.14));

  mx.fillStyle = "#000";
  mx.textBaseline = "alphabetic";
  mx.fillText(word, (maskW - vw) / 2 + lb, maskH - desc - bottomPad);

  const px = mx.getImageData(0, 0, maskW, maskH).data;
  const yStart = height - maskH;
  const dots: HalftoneDot[] = [];
  const rng = mulberry32(42109);
  const centerX = width / 2;
  const centerY = yStart + maskH * 0.55;
  const maxDist = Math.hypot(maskW * 0.5, maskH * 0.65) || 1;

  for (let gy = 0; gy < Math.ceil(maskH / gap); gy += 1) {
    for (let gx = 0; gx < Math.ceil(maskW / gap); gx += 1) {
      let sum = 0;
      for (let sy = 0; sy < 3; sy += 1) {
        for (let sx = 0; sx < 3; sx += 1) {
          const x = Math.min(maskW - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
          const y = Math.min(maskH - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
          sum += px[(y * maskW + x) * 4 + 3];
        }
      }
      const cov = sum / (9 * 255);
      if (cov < 0.08) continue;
      const hx = gx * gap + gap / 2;
      const hy = yStart + gy * gap + gap / 2;
      const dx = hx - centerX;
      const dy = hy - centerY;
      dots.push({
        hx,
        hy,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        r: halftoneDotRadius(cov, gap, 0.52),
        distNorm: clamp(Math.hypot(dx, dy) / maxDist),
        angle: Math.atan2(dy, dx),
        seedOffset: (rng() - 0.5) * 0.14,
      });
    }
  }
  return dots;
}

function NodeIcon({ index }: { index: number }) {
  if (index === 0) return <GitHubIcon />;
  if (index === 1) return <PullRequestIcon />;
  if (index === 2) return <CheckShieldIcon />;
  return <MergeForkIcon />;
}

/** Smoothly stroke-drawn uniform 6px geometric seals matching the 10s v2 film. */
function SealGlyph({
  id,
  svgRef,
}: {
  id: (typeof FILM_SEALS)[number]["id"];
  svgRef?: (el: SVGSVGElement | null) => void;
}) {
  if (id === "self-merge") {
    return (
      <svg ref={svgRef} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <circle
          data-draw="0"
          cx="29"
          cy="60"
          r="17"
          stroke={FILM_PALETTE.bad}
          strokeWidth="5.5"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <path
          data-draw="1"
          d="M52 53h16"
          stroke={FILM_PALETTE.bad}
          strokeWidth="5.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <path
          data-draw="1"
          d="M52 67h16"
          stroke={FILM_PALETTE.bad}
          strokeWidth="5.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <path
          data-draw="2"
          d="M65 44 55 76"
          stroke={FILM_PALETTE.bad}
          strokeWidth="5.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <circle
          data-draw="3"
          cx="91"
          cy="60"
          r="17"
          stroke={FILM_PALETTE.bad}
          strokeWidth="5.5"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
      </svg>
    );
  }
  if (id === "dedup") {
    return (
      <svg ref={svgRef} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <circle
          data-draw="0"
          cx="60"
          cy="60"
          r="46"
          stroke={FILM_PALETTE.accentBright}
          strokeWidth="5.5"
          transform="rotate(-90 60 60)"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
        />
        <text
          data-fade="1"
          x="60"
          y="63"
          textAnchor="middle"
          dominantBaseline="middle"
          fill={FILM_PALETTE.accentBright}
          fontFamily="var(--font-mono)"
          fontSize="38"
          fontWeight="800"
          letterSpacing="-0.03em"
          style={{ opacity: 0 }}
        >
          1×
        </text>
      </svg>
    );
  }
  return (
    <svg ref={svgRef} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path
        data-draw="0"
        d="M60 14 24 30v27.5c0 23.2 15.5 44.2 36 50.5 20.5-6.3 36-27.3 36-50.5V30L60 14Z"
        stroke={FILM_PALETTE.accentBright}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
      />
      <path
        data-draw="1"
        d="m43 61 12 12 23-24"
        stroke={FILM_PALETTE.accentBright}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
      />
    </svg>
  );
}

/** Static editorial fallback shown when `prefers-reduced-motion: reduce` is enabled. */
function ReducedMotionLanding({
  heroCta,
  finaleCta,
  authConfigured,
  repoUrl,
}: ScrollFilmStageProps) {
  return (
    <div className={styles.reducedStack}>
      <section id="top" className={`${styles.reducedBand} ${styles.reducedBandHero}`} aria-labelledby="landing-title">
        <div className={styles.heroInner}>
          <p className={styles.heroLockup} aria-hidden="true">
            <MergeForkIcon className={styles.heroMark} />
            <span>
              <span className="text-white">Open</span>
              <span className="text-green">Score</span>
            </span>
          </p>
          <h1 id="landing-title" className={styles.heroSubtitle}>
            Global rankings for <span className="text-green no-break">open-source</span> contributors.
          </h1>
          <div className={styles.heroActions}>
            {heroCta}
            <a href="#workflow" className={styles.heroSecondary}>
              Watch the flow ↓
            </a>
          </div>
          {!authConfigured ? (
            <p className={styles.heroAuthNote}>
              GitHub sign-in is not configured in this environment.
            </p>
          ) : null}
        </div>
      </section>

      <section id="workflow" className={styles.reducedBand} aria-labelledby="workflow-heading">
        <div className={styles.flowInner}>
          <h2 id="workflow-heading" className={styles.chapterTitle}>
            From merged PR to <span className="text-green">verified rank.</span>
          </h2>
          <div className={styles.reducedFlowGrid}>
            <span className={styles.reducedFlowRailLine} aria-hidden="true" />
            {FILM_NODES.map((node, index) => (
              <div key={node.id} className={styles.flowNode} data-on="true">
                <span className={styles.flowStep}>{node.step}</span>
                <div className={styles.flowCircle} aria-hidden="true">
                  <NodeIcon index={index} />
                </div>
                <span className={styles.flowLabel}>{node.label}</span>
                <p className={styles.reducedFlowCaption}>{node.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="integrity" className={styles.reducedBand} aria-labelledby="integrity-heading">
        <div className={styles.fairInner}>
          <h2 id="integrity-heading" className={styles.chapterTitle}>
            Built for <span className="text-green">verifiable</span> fairness.
          </h2>
          <div className={styles.fairRule} aria-hidden="true" />
          <div className={styles.fairGrid}>
            {FILM_SEALS.map((seal, index) => (
              <article key={seal.id} className={styles.fairCol}>
                {index > 0 ? <span className={styles.fairDivider} aria-hidden="true" /> : null}
                <div className={styles.fairSeal}>
                  <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
                    {seal.id === "self-merge" ? (
                      <>
                        <circle cx="29" cy="60" r="17" stroke={FILM_PALETTE.bad} strokeWidth="5.5" />
                        <path d="M52 53h16M52 67h16M65 44 55 76" stroke={FILM_PALETTE.bad} strokeWidth="5.5" strokeLinecap="round" />
                        <circle cx="91" cy="60" r="17" stroke={FILM_PALETTE.bad} strokeWidth="5.5" />
                      </>
                    ) : seal.id === "dedup" ? (
                      <>
                        <circle cx="60" cy="60" r="46" stroke={FILM_PALETTE.accentBright} strokeWidth="5.5" />
                        <text x="60" y="63" textAnchor="middle" dominantBaseline="middle" fill={FILM_PALETTE.accentBright} fontFamily="var(--font-mono)" fontSize="38" fontWeight="800">
                          1×
                        </text>
                      </>
                    ) : (
                      <>
                        <path d="M60 14 24 30v27.5c0 23.2 15.5 44.2 36 50.5 20.5-6.3 36-27.3 36-50.5V30L60 14Z" stroke={FILM_PALETTE.accentBright} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="m43 61 12 12 23-24" stroke={FILM_PALETTE.accentBright} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
                      </>
                    )}
                  </svg>
                </div>
                <h3 className={styles.fairTitle}>{seal.title}</h3>
                <p className={styles.fairSub}>{seal.sub}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="proof" className={`${styles.reducedBand} ${styles.reducedBandAccent}`} aria-labelledby="proof-heading">
        <div className={styles.proofInner}>
          <h2 id="proof-heading" className={styles.shipText}>
            Ship code.
          </h2>
          <p className={styles.provePill}>Prove it.</p>
          <div className={styles.proofRule} aria-hidden="true" />
          <p className={styles.proofMeta}>Independent · Auditable · Open source</p>
        </div>
      </section>

      <section id="access" className={styles.reducedBand} aria-labelledby="access-heading">
        <div className={styles.finaleCenter}>
          <h2 id="access-heading" className={styles.finaleLockup}>
            Ready to prove your <span className="text-green">PRs?</span>
          </h2>
          <p className={styles.finaleLead}>
            Connect GitHub to enter the workspace and build a verifiable public rank.
          </p>
          <div className={styles.finaleActions}>
            {finaleCta}
            <Link className={styles.heroSecondary} href="/how-it-works">
              Inspect scoring rules →
            </Link>
          </div>
        </div>
        <div className={styles.finaleFooterBar}>
          <span>Verified open-source competition</span>
          <nav className={styles.finaleFooterNav} aria-label="Footer">
            <Link href="/app">Workspace</Link>
            <Link href="/league" prefetch={false}>League</Link>
            <Link href="/how-it-works">How it works</Link>
            <a href={repoUrl}>GitHub</a>
            <a href="#top">Back to top</a>
          </nav>
        </div>
      </section>
    </div>
  );
}

/**
 * One continuous scroll-driven landing experience reconstructed from the 10s v2 film.
 * Scrolling forward advances the aperture pulse through every chapter; scrolling back
 * plays every particle, rail beam, seal stroke, circular flood, and halftone dot in reverse.
 */
export function ScrollFilmStage(props: ScrollFilmStageProps) {
  const { heroCta, finaleCta, authConfigured, repoUrl } = props;
  const [reducedMotion, setReducedMotion] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const heroLayerRef = useRef<HTMLDivElement>(null);
  const heroScrollCueRef = useRef<HTMLAnchorElement>(null);
  const flowLayerRef = useRef<HTMLDivElement>(null);
  const fairLayerRef = useRef<HTMLDivElement>(null);
  const fairRuleRef = useRef<HTMLDivElement>(null);
  const proofLayerRef = useRef<HTMLDivElement>(null);
  const proofInnerRef = useRef<HTMLDivElement>(null);
  const finaleLayerRef = useRef<HTMLDivElement>(null);
  const finaleCenterRef = useRef<HTMLDivElement>(null);
  const finaleFooterRef = useRef<HTMLDivElement>(null);
  const hitZoneRef = useRef<HTMLDivElement>(null);
  const chapterRailRef = useRef<HTMLElement>(null);

  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nodeCircleRefs = useRef<(HTMLDivElement | null)[]>([]);
  const captionRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const dividerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sealWrapRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sealSvgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const railTickRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const shipRef = useRef<HTMLHeadingElement>(null);
  const proveRef = useRef<HTMLParagraphElement>(null);
  const proofRuleRef = useRef<HTMLDivElement>(null);
  const proofMetaRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      document.getElementById("landing-header-host")?.setAttribute("data-polarity", "dark");
      return;
    }

    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const headerHost = document.getElementById("landing-header-host");

    let w = Math.max(1, window.innerWidth);
    let h = Math.max(1, window.innerHeight);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Measured geometry (relative to stage top-left, independent of scroll transform)
    let nodeCenters: Point[] = [];
    let fairRuleRect: RectBox = { left: w * 0.1, right: w * 0.9, top: h * 0.34, bottom: h * 0.34 + 1, cx: w / 2, cy: h * 0.34, width: w * 0.8 };
    let phosphorOrigin: Point = { x: w / 2, y: h * 0.56 };
    let obsidianOrigin: Point = { x: w / 2, y: h * 0.56 };

    const grainTile = buildGrainTile();
    let dots: HalftoneDot[] = [];
    let grainPattern: CanvasPattern | null = null;

    // Smoothed scroll state
    const readTargetProgress = () => {
      const rect = track.getBoundingClientRect();
      const maxScroll = Math.max(1, rect.height - h);
      return clamp(-rect.top / maxScroll, 0, 1);
    };
    let targetP = readTargetProgress();
    let displayP = targetP;
    let lastTs = performance.now();
    let raf = 0;

    // Interactive hover state: Ch 0 ledger tiles + Ch 4 halftone pointer/shockwave
    const tileHovers = new Map<string, TileHover>();
    let lastTileKey = "";
    let pointerX = -1e5;
    let pointerY = -1e5;
    let shockRing = { x: 0, y: 0, t: -1 };
    let lastPolarity: "dark" | "accent" = "dark";
    let lastHeaderTransition = false;
    let lastChapter = -1;
    let lastActiveNode = -1;

    const measure = () => {
      const stageRect = stage.getBoundingClientRect();
      w = Math.max(1, Math.round(stageRect.width));
      h = Math.max(1, Math.round(stageRect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      grainPattern = ctx.createPattern(grainTile, "repeat");

      const fontFamily = getComputedStyle(document.body).fontFamily;
      dots = buildHalftoneDots(w, h, fontFamily);

      // Measure DOM centers with transforms temporarily cleared so coordinates are exact!
      const flowLayer = flowLayerRef.current;
      const fairLayer = fairLayerRef.current;
      const proofLayer = proofLayerRef.current;
      const savedFlowT = flowLayer?.style.transform ?? "";
      const savedFairT = fairLayer?.style.transform ?? "";
      const savedProofClip = proofLayer?.style.clipPath ?? "";
      if (flowLayer) flowLayer.style.transform = "none";
      if (fairLayer) fairLayer.style.transform = "none";
      if (proofLayer) proofLayer.style.clipPath = "none";

      nodeCenters = nodeCircleRefs.current.map((el, i) => {
        if (!el) return { x: w * (0.18 + i * 0.213), y: h * 0.54 };
        const saved = el.style.transform;
        el.style.transform = "none";
        const r = el.getBoundingClientRect();
        el.style.transform = saved;
        return {
          x: r.left - stageRect.left + r.width / 2,
          y: r.top - stageRect.top + r.height / 2,
        };
      });

      if (fairRuleRef.current) {
        const rr = fairRuleRef.current.getBoundingClientRect();
        fairRuleRect = {
          left: rr.left - stageRect.left,
          right: rr.right - stageRect.left,
          top: rr.top - stageRect.top,
          bottom: rr.bottom - stageRect.top,
          cx: rr.left - stageRect.left + rr.width / 2,
          cy: rr.top - stageRect.top + rr.height / 2,
          width: rr.width,
        };
      }

      // Launch phosphor aperture straight from center of the (1×) seal (index 1)
      const dedupWrap = sealWrapRefs.current[1];
      if (dedupWrap) {
        const saved = dedupWrap.style.transform;
        dedupWrap.style.transform = "none";
        const dr = dedupWrap.getBoundingClientRect();
        dedupWrap.style.transform = saved;
        phosphorOrigin = {
          x: dr.left - stageRect.left + dr.width / 2,
          y: dr.top - stageRect.top + dr.height / 2,
        };
      } else {
        phosphorOrigin = { x: w / 2, y: h * 0.56 };
      }

      // Launch obsidian aperture straight from center of [Prove it.] pill
      if (proveRef.current) {
        const saved = proveRef.current.style.transform;
        proveRef.current.style.transform = "none";
        const pr = proveRef.current.getBoundingClientRect();
        proveRef.current.style.transform = saved;
        obsidianOrigin = {
          x: pr.left - stageRect.left + pr.width / 2,
          y: pr.top - stageRect.top + pr.height / 2,
        };
      } else {
        obsidianOrigin = { x: w / 2, y: h * 0.54 };
      }

      if (flowLayer) flowLayer.style.transform = savedFlowT;
      if (fairLayer) fairLayer.style.transform = savedFairT;
      if (proofLayer) proofLayer.style.clipPath = savedProofClip;
    };

    const drawGridAndMorph = (s: FilmState, now: number) => {
      // Base carbon-graphite radial depth glow (never flat dead black)
      ctx.fillStyle = FILM_PALETTE.paper;
      ctx.fillRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.46, 0, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.58);
      glow.addColorStop(0, "rgba(81, 208, 93, 0.045)");
      glow.addColorStop(0.52, "rgba(18, 28, 20, 0.028)");
      glow.addColorStop(1, "rgba(5, 7, 5, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const cell = w < 768 ? 64 : 96;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const centerX = w / 2;
      const centerY = h / 2;
      const maxDim = Math.hypot(w * 0.56, h * 0.58);

      // Subtle resting ambient breathing wave on Frame 0 so it never feels frozen
      const idleWave = 0.30 + 0.05 * Math.sin(now * 0.0014);
      const waveR = lerp(Math.min(w, h) * idleWave, maxDim * 1.18, s.heroWaveNorm);
      // Elliptical clear zone keeps flipped green tiles clear of the lockup, subtitle & CTAs
      const clearRx = w < 768 ? Math.max(195, w * 0.54) : Math.min(480, w * 0.34);
      const clearRy = w < 768 ? 225 : 220;
      const waveBand = w < 768 ? 96 : 175;
      const gridAlpha = clamp(1 - s.heroGridCollapse * 0.62);
      const targetRailY = nodeCenters[0]?.y ?? centerY;
      const collapse = s.heroGridCollapse;

      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const x = c * cell;
          const y = r * cell;
          const cx = x + cell / 2;
          const cy = y + cell / 2;
          const dxN = (cx - centerX) / (w * 0.56);
          const dyN = (cy - centerY) / (h * 0.62);
          const vig = clamp(1 - (dxN * dxN + dyN * dyN) * 0.72, 0.12, 1);

          let flip = 0;
          if (collapse < 0.99) {
            const ellip = Math.hypot((cx - centerX) / clearRx, (cy - centerY) / clearRy);
            if (ellip > 1.0) {
              const d = Math.hypot(cx - centerX, cy - centerY);
              const band = Math.abs(d - waveR);
              if (band < waveBand) {
                const edgeFade = clamp((ellip - 1.0) / 0.25);
                flip = (1 - band / waveBand) * vig * edgeFade * (1 - collapse * 0.4);
              }
            }
          }

          // Pointer hover flip strictly in Ch 0
          const hover = tileHovers.get(`${c}:${r}`);
          if (hover && s.heroInteractive) {
            const age = (now - hover.born) / 480;
            const decay = clamp(1 - age);
            flip = Math.max(flip, decay * 0.92 * vig);
          }

          if (flip > 0.08 && s.p < 0.26) {
            // During grid -> rail morph, flipped phosphor squares arc inward toward the rail center
            const arcLift = Math.sin(collapse * Math.PI) * -Math.sign(cy - targetRailY) * 28;
            const tx = lerp(cx, nodeCenters[0]?.x ?? centerX * 0.5, collapse * 0.85);
            const ty = lerp(cy, targetRailY, collapse) + arcLift;
            const sy = Math.max(0.24, Math.abs(Math.cos(flip * Math.PI * 0.68)));
            const sw = lerp(cell - 4, 18, collapse);
            const sh = lerp(cell * sy - 4, 4, collapse);

            ctx.save();
            ctx.globalAlpha = flip * 0.22 * (1 - collapse * 0.4);
            ctx.fillStyle = FILM_PALETTE.accent;
            ctx.fillRect(tx - sw / 2, ty - sh / 2, sw, sh);
            ctx.globalAlpha = flip * 0.56 * (1 - collapse * 0.35);
            ctx.strokeStyle = FILM_PALETTE.accent;
            ctx.strokeRect(tx - sw / 2 + 0.5, ty - sh / 2 + 0.5, Math.max(1, sw - 1), Math.max(1, sh - 1));
            ctx.restore();
          } else {
            ctx.save();
            ctx.globalAlpha = vig * gridAlpha;
            ctx.strokeStyle = "rgba(237, 240, 237, 0.04)";
            ctx.strokeRect(x + 0.5, y + 0.5, cell, cell);
            ctx.restore();
          }
        }
      }
    };

    const drawRailAndMorph = (s: FilmState) => {
      if (nodeCenters.length < 4) return;
      if (s.flowOpacity <= 0.005 && s.railToRule <= 0.001) return;
      if (s.phosphorAperture >= 0.99) return;

      const isVertical = w < 768;
      const morph = s.railToRule;
      const railAlpha = s.flowOpacity > 0.005 ? Math.max(s.flowOpacity, morph > 0 && morph < 1 ? 1 - morph : 0) : (morph > 0 && morph < 1 ? 1 - morph : 0);

      // Compute morphed beam endpoints: starts at nodeCenters[0..3], rises smoothly to fairRuleRect!
      const p0 = nodeCenters[0];
      const p3 = nodeCenters[3];
      const shift = s.flowShiftY;

      if (!isVertical) {
        const yFrom = p0.y + shift;
        const y = lerp(yFrom, fairRuleRect.cy, morph);
        const x1 = lerp(p0.x, fairRuleRect.left, morph);
        const x2 = lerp(p3.x, fairRuleRect.right, morph);
        const thick = lerp(4, 1, morph);

        ctx.save();
        ctx.globalAlpha = clamp(railAlpha);
        ctx.fillStyle = FILM_PALETTE.rule2;
        ctx.fillRect(x1, y - thick / 2, x2 - x1, thick);

        const beamW = Math.max(0, (x2 - x1) * (morph > 0.01 ? 1 : s.beamProgress));
        if (beamW > 0.5) {
          ctx.fillStyle = mixRgb(RGB_DOT_ACCENT, hexToRgb(FILM_PALETTE.rule2), morph);
          ctx.fillRect(x1, y - thick / 2, beamW, thick);
        }

        // Traveling luminous pulse head dot
        if (morph < 0.25 && s.beamProgress > 0.005) {
          const headX = lerp(p0.x, p3.x, s.beamProgress);
          ctx.globalAlpha = clamp(s.flowOpacity * (1 - morph * 4));
          ctx.beginPath();
          ctx.arc(headX, y, 9, 0, Math.PI * 2);
          ctx.fillStyle = FILM_PALETTE.accentBright;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(headX, y, 18, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(126, 237, 132, 0.20)";
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Mobile vertical spine pouring top -> bottom between nodes 01 -> 04
        const x = p0.x;
        const y1 = p0.y + shift;
        const y2 = p3.y + shift;
        ctx.save();
        ctx.globalAlpha = clamp(s.flowOpacity * (1 - morph));
        ctx.fillStyle = FILM_PALETTE.rule2;
        ctx.fillRect(x - 1.5, y1, 3, Math.max(0, y2 - y1));

        const beamH = Math.max(0, (y2 - y1) * s.beamProgress);
        if (beamH > 0.5) {
          ctx.fillStyle = FILM_PALETTE.accent;
          ctx.fillRect(x - 1.5, y1, 3, beamH);
        }
        if (s.beamProgress > 0.005 && morph < 0.25) {
          const headY = lerp(y1, y2, s.beamProgress);
          ctx.beginPath();
          ctx.arc(x, headY, 7, 0, Math.PI * 2);
          ctx.fillStyle = FILM_PALETTE.accentBright;
          ctx.fill();
        }
        ctx.restore();
      }

      // Expanding concentric confirmation halos around each triggered node
      if (morph < 0.35 && s.flowOpacity > 0.01) {
        const baseR = (nodeCircleRefs.current[0]?.offsetWidth ?? 76) / 2;
        for (let i = 0; i < 4; i += 1) {
          const hProg = s.nodeHalos[i];
          if (hProg <= 0.001 || hProg >= 0.999) continue;
          const nc = nodeCenters[i];
          ctx.save();
          ctx.beginPath();
          ctx.arc(nc.x, nc.y + shift, baseR + hProg * (w < 768 ? 34 : 52), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(81, 208, 93, ${((1 - hProg) * 0.55 * s.flowOpacity).toFixed(3)})`;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }
      }
    };

    const drawPhosphorAperture = (s: FilmState) => {
      if (s.phosphorAperture <= 0.001 || s.obsidianAperture >= 0.999) return 0;
      const ox = phosphorOrigin.x;
      const oy = phosphorOrigin.y;
      const farR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) * 1.06;
      const radius = Math.max(1, s.phosphorAperture * farR);

      ctx.save();
      ctx.beginPath();
      ctx.arc(ox, oy, radius, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = FILM_PALETTE.accent;
      ctx.fillRect(0, 0, w, h);

      // Subtle obsidian-tinted halftone ripple field inside the phosphor plane
      const step = w < 768 ? 30 : 44;
      const waveR = 120 + s.proofWaveNorm * farR * 1.05;
      const waveBand = w < 768 ? 175 : 240;
      ctx.fillStyle = "rgba(3, 11, 4, 0.105)";
      for (let y = step / 2; y < h; y += step) {
        for (let x = step / 2; x < w; x += step) {
          const d = Math.hypot(x - ox, y - oy);
          const band = Math.max(0, 1 - Math.abs(d - waveR) / waveBand);
          const ambient = 0.14;
          const strength = Math.max(ambient, band);
          ctx.beginPath();
          ctx.arc(x, y, 1.5 + strength * (w < 768 ? 5.2 : 8.0), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Crisp inner aperture edge highlight while expanding
      if (s.phosphorAperture < 0.96) {
        ctx.beginPath();
        ctx.arc(ox, oy, Math.max(1, radius - 2), 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(3, 11, 4, 0.20)";
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();
      return radius;
    };

    const drawObsidianAndHalftone = (s: FilmState, now: number): { radius: number; halftoneMoving: boolean } => {
      if (s.obsidianAperture <= 0.001) return { radius: 0, halftoneMoving: false };
      const ox = obsidianOrigin.x;
      const oy = obsidianOrigin.y;
      const farR = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) * 1.06;
      const radius = Math.max(1, s.obsidianAperture * farR);

      ctx.save();
      ctx.beginPath();
      ctx.arc(ox, oy, radius, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillStyle = FILM_PALETTE.paper;
      ctx.fillRect(0, 0, w, h);

      // Subtle atmospheric phosphor halo behind the Access lockup
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.46, Math.hypot(w, h) * 0.55);
      glow.addColorStop(0, "rgba(81, 208, 93, 0.05)");
      glow.addColorStop(1, "rgba(5, 7, 5, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Halftone dot-matrix "openscore" wordmark: assembles radially on scroll, interactive once settled!
      const assemble = s.halftoneAssemble;
      const ringR = assemble * Math.hypot(w * 0.56, h * 0.35);
      const ringAge = shockRing.t < 0 ? 1e9 : now - shockRing.t;
      const shockR = ringAge * 0.85;
      const pointerRadius = s.halftoneInteractive ? (w < 768 ? 64 : 92) : 0;
      let halftoneMoving = ringAge < 900;

      const anchorX = w / 2;
      const anchorY = h - 90;

      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        const stagger = clamp((assemble - d.distNorm * 0.42 + d.seedOffset) / 0.58);
        if (stagger <= 0.01) continue;
        const localE = easeInOutCubic(stagger);

        let x = d.x;
        let y = d.y;
        let vx = d.vx;
        let vy = d.vy;

        if (s.halftoneInteractive && stagger >= 0.99) {
          if (ringAge < 900) {
            const dx = d.hx - shockRing.x;
            const dy = d.hy - shockRing.y;
            const dist = Math.sqrt(dx * dx + dy * dy) + 0.001;
            const band = 1 - Math.min(1, Math.abs(dist - shockR) / 28);
            if (band > 0) {
              const f = band * 3.4 * (1 - ringAge / 900);
              vx += (dx / dist) * f;
              vy += (dy / dist) * f;
            }
          }
          if (pointerRadius > 0) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const d2 = dx * dx + dy * dy;
            if (d2 < pointerRadius * pointerRadius) {
              const dist = Math.sqrt(d2) + 0.001;
              const f = (1 - dist / pointerRadius) * 2.5;
              vx += (dx / dist) * f;
              vy += (dy / dist) * f;
            }
          }
          vx = (vx + (d.hx - x) * 0.055) * 0.84;
          vy = (vy + (d.hy - y) * 0.055) * 0.84;
          x += vx;
          y += vy;
          if (Math.abs(vx) + Math.abs(vy) > 0.02 || Math.abs(x - d.hx) + Math.abs(y - d.hy) > 0.06) {
            halftoneMoving = true;
          } else {
            x = d.hx;
            y = d.hy;
            vx = 0;
            vy = 0;
          }
          d.x = x;
          d.y = y;
          d.vx = vx;
          d.vy = vy;
        } else {
          // Pure scroll-driven assembly pose (100% reversible!)
          const radialOffset = (1 - localE) * (w < 768 ? 38 : 68);
          x = d.hx + Math.cos(d.angle) * radialOffset;
          y = d.hy + Math.sin(d.angle) * radialOffset + (1 - localE) * 18;
          d.x = d.hx;
          d.y = d.hy;
          d.vx = 0;
          d.vy = 0;
        }

        const disp = Math.hypot(x - d.hx, y - d.hy);
        const warm = clamp(disp / 28);
        const waveGlow = assemble < 0.99
          ? Math.max(0, 1 - Math.abs(Math.hypot(d.hx - anchorX, d.hy - anchorY) - ringR) / 145)
          : 0.34 + 0.28 * Math.sin(now * 0.0022 - d.distNorm * 5.2);

        const dotColor = warm > 0.02
          ? mixRgb(RGB_DOT_ACCENT, RGB_DOT_BRIGHT, warm)
          : mixRgb(RGB_DOT_REST, RGB_DOT_ACCENT, clamp(waveGlow * 0.92 + (1 - localE) * 0.55));

        ctx.globalAlpha = clamp(localE * 1.15);
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(x, y, d.r * (0.45 + 0.55 * localE), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      return { radius, halftoneMoving };
    };

    const drawGrain = (alpha: number) => {
      if (!grainPattern || alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = grainPattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    };

    const applyDomState = (s: FilmState, phosphorR: number, obsidianR: number) => {
      // Chapter 0: Hero
      if (heroLayerRef.current) {
        heroLayerRef.current.style.opacity = s.heroOpacity.toFixed(4);
        heroLayerRef.current.style.transform = `translate3d(0, ${s.heroShiftY.toFixed(2)}px, 0)`;
        heroLayerRef.current.style.visibility = s.heroOpacity < 0.01 ? "hidden" : "visible";
      }
      if (heroScrollCueRef.current) {
        const cueAlpha = clamp(1 - s.p / 0.07);
        heroScrollCueRef.current.style.opacity = cueAlpha.toFixed(3);
        heroScrollCueRef.current.style.pointerEvents = cueAlpha > 0.1 ? "auto" : "none";
      }

      // Chapter 1: 4-Node Flow
      if (flowLayerRef.current) {
        flowLayerRef.current.style.opacity = s.flowOpacity.toFixed(4);
        flowLayerRef.current.style.transform = `translate3d(0, ${s.flowShiftY.toFixed(2)}px, 0)`;
        flowLayerRef.current.style.visibility = s.flowOpacity < 0.01 ? "hidden" : "visible";
      }
      for (let i = 0; i < 4; i += 1) {
        const on = s.nodeActivations[i] > 0.15;
        const nodeEl = nodeRefs.current[i];
        if (nodeEl) nodeEl.dataset.on = on ? "true" : "false";
        const circleEl = nodeCircleRefs.current[i];
        if (circleEl) {
          const baseScale = on ? lerp(0.9, 1.0, s.nodeActivations[i]) : 0.9;
          const shrink = lerp(1, 0.35, s.nodesRetract);
          circleEl.style.transform = `scale(${(baseScale * shrink).toFixed(4)})`;
        }
      }
      if (s.activeNodeIndex !== lastActiveNode) {
        lastActiveNode = s.activeNodeIndex;
        captionRefs.current.forEach((cap, idx) => {
          if (!cap) return;
          cap.style.opacity = idx === s.activeNodeIndex ? "1" : "0";
          cap.style.transform = idx === s.activeNodeIndex ? "translate3d(0, 0, 0)" : "translate3d(0, 8px, 0)";
        });
      }

      // Chapter 2: Fairness Seals (recede cleanly BEFORE phosphor aperture edge crosses them)
      const fairRecede = 1 - easeInOutCubic(clamp(s.phosphorAperture / 0.18));
      if (fairLayerRef.current) {
        const fairAlpha = s.fairOpacity * fairRecede;
        fairLayerRef.current.style.opacity = fairAlpha.toFixed(4);
        fairLayerRef.current.style.transform = `translate3d(0, ${s.fairShiftY.toFixed(2)}px, 0) scale(${lerp(0.95, 1, fairRecede).toFixed(4)})`;
        fairLayerRef.current.style.visibility = fairAlpha < 0.01 ? "hidden" : "visible";
      }
      if (fairRuleRef.current) {
        fairRuleRef.current.style.transform = `scaleX(${s.fairRuleScaleX.toFixed(4)})`;
      }
      dividerRefs.current.forEach((div) => {
        if (div) div.style.transform = `scaleY(${s.dividerDraw.toFixed(4)})`;
      });
      for (let i = 0; i < 3; i += 1) {
        const draw = s.sealDraws[i];
        const reveal = s.sealReveals[i];
        const wrap = sealWrapRefs.current[i];
        if (wrap) {
          const ant = i === 1 ? s.centerSealPulse : 1;
          wrap.style.transform = `translate3d(0, ${((1 - reveal) * 18).toFixed(2)}px, 0) scale(${(lerp(0.92, 1, reveal) * ant).toFixed(4)})`;
          wrap.style.opacity = clamp(0.2 + 0.8 * reveal).toFixed(3);
        }
        const svg = sealSvgRefs.current[i];
        if (!svg) continue;
        const paths = svg.querySelectorAll<SVGElement>("[data-draw]");
        const maxOrder = Array.from(paths).reduce(
          (acc, el) => Math.max(acc, Number(el.dataset.draw || "0")),
          0
        );
        const span = maxOrder > 0 ? 0.58 : 1;
        const step = maxOrder > 0 ? (1 - span) / maxOrder : 0;
        paths.forEach((el) => {
          const order = Number(el.dataset.draw || "0");
          const localU = clamp((draw - order * step) / span);
          el.style.strokeDashoffset = (1 - localU).toFixed(4);
        });
        const fades = svg.querySelectorAll<SVGElement>("[data-fade]");
        fades.forEach((el) => {
          const u = clamp((draw - 0.35) / 0.5);
          el.style.opacity = u.toFixed(3);
        });
      }

      // Chapter 3: Phosphor Aperture Clip synced pixel-for-pixel to Canvas
      if (proofLayerRef.current) {
        if (s.phosphorAperture <= 0.001 || s.obsidianAperture >= 0.999) {
          proofLayerRef.current.style.visibility = "hidden";
          proofLayerRef.current.style.clipPath = "circle(0px at 50% 50%)";
        } else {
          proofLayerRef.current.style.visibility = "visible";
          proofLayerRef.current.style.clipPath = `circle(${phosphorR.toFixed(1)}px at ${phosphorOrigin.x.toFixed(1)}px ${phosphorOrigin.y.toFixed(1)}px)`;
        }
      }
      if (proofInnerRef.current) {
        const proofExit = 1 - easeInOutCubic(clamp(s.obsidianAperture / 0.16));
        proofInnerRef.current.style.opacity = proofExit.toFixed(3);
        proofInnerRef.current.style.transform = `scale(${lerp(0.94, 1, proofExit).toFixed(4)})`;
      }
      if (shipRef.current) {
        shipRef.current.style.opacity = s.shipOpacity.toFixed(3);
        shipRef.current.style.transform = `translate3d(0, ${s.shipShiftY.toFixed(2)}px, 0) scale(${s.shipScale.toFixed(4)})`;
      }
      if (proveRef.current) {
        proveRef.current.style.opacity = s.proveOpacity.toFixed(3);
        proveRef.current.style.transform = `translate3d(0, ${s.proveShiftY.toFixed(2)}px, 0) scale(${s.proveScale.toFixed(4)})`;
      }
      if (proofRuleRef.current) {
        proofRuleRef.current.style.transform = `scaleX(${s.proofRuleScaleX.toFixed(4)})`;
      }
      if (proofMetaRef.current) {
        proofMetaRef.current.style.opacity = s.proofMetaOpacity.toFixed(3);
      }

      // Chapter 4: Obsidian Aperture + Access Request Finale
      if (finaleLayerRef.current) {
        if (s.obsidianAperture <= 0.001) {
          finaleLayerRef.current.style.visibility = "hidden";
          finaleLayerRef.current.style.clipPath = "circle(0px at 50% 50%)";
        } else {
          finaleLayerRef.current.style.visibility = "visible";
          finaleLayerRef.current.style.clipPath = `circle(${obsidianR.toFixed(1)}px at ${obsidianOrigin.x.toFixed(1)}px ${obsidianOrigin.y.toFixed(1)}px)`;
        }
      }
      if (finaleCenterRef.current) {
        finaleCenterRef.current.style.opacity = s.finaleOpacity.toFixed(3);
        finaleCenterRef.current.style.transform = `translate3d(0, ${s.finaleShiftY.toFixed(2)}px, 0)`;
        finaleCenterRef.current.style.pointerEvents = s.finaleOpacity > 0.6 ? "auto" : "none";
      }
      if (finaleFooterRef.current) {
        const footAlpha = clamp((s.finaleOpacity - 0.35) / 0.65);
        finaleFooterRef.current.style.opacity = footAlpha.toFixed(3);
        finaleFooterRef.current.style.pointerEvents = footAlpha > 0.6 ? "auto" : "none";
      }
      if (hitZoneRef.current) {
        hitZoneRef.current.dataset.active = s.halftoneInteractive ? "true" : "false";
      }

      // Adaptive header & chapter rail polarity + transparent chrome during circle transitions
      if (s.headerPolarity !== lastPolarity) {
        lastPolarity = s.headerPolarity;
        headerHost?.setAttribute("data-polarity", s.headerPolarity);
        chapterRailRef.current?.setAttribute("data-polarity", s.headerPolarity);
      }
      if (s.headerTransition !== lastHeaderTransition) {
        lastHeaderTransition = s.headerTransition;
        headerHost?.setAttribute("data-transition", s.headerTransition ? "true" : "false");
      }
      if (s.activeChapterIndex !== lastChapter) {
        lastChapter = s.activeChapterIndex;
        railTickRefs.current.forEach((btn, idx) => {
          if (!btn) return;
          if (idx === s.activeChapterIndex) btn.setAttribute("aria-current", "step");
          else btn.removeAttribute("aria-current");
        });
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      // Reversible exponential smoothing: instant on trackpads, silky on stepped wheels
      const k = 1 - Math.exp(-dt * 14);
      const diff = targetP - displayP;
      if (Math.abs(diff) < 0.00015) displayP = targetP;
      else displayP += diff * k;

      const s = computeFilmState(displayP);

      // Prune decayed tile hovers
      let tilesAlive = false;
      tileHovers.forEach((val, key) => {
        if (now - val.born > 500) tileHovers.delete(key);
        else tilesAlive = true;
      });

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGridAndMorph(s, now);
      drawRailAndMorph(s);
      const phosphorR = drawPhosphorAperture(s);
      const { radius: obsidianR, halftoneMoving } = drawObsidianAndHalftone(s, now);
      drawGrain(s.grainAlpha);
      applyDomState(s, phosphorR, obsidianR);

      const needMore =
        Math.abs(targetP - displayP) >= 0.00015 ||
        tilesAlive ||
        halftoneMoving ||
        s.heroInteractive ||
        (s.halftoneInteractive && pointerX > -1e4);

      if (needMore) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (!raf) {
        lastTs = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetP = readTargetProgress();
      wake();
    };

    const onResize = () => {
      measure();
      targetP = readTargetProgress();
      wake();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const lx = event.clientX - rect.left;
      const ly = event.clientY - rect.top;
      pointerX = lx;
      pointerY = ly;

      // Rest-state tile hover flip on Frame 0 (Ch 0)
      if (displayP < 0.11 && (event.pointerType === "mouse" || event.pointerType === "pen")) {
        const cell = w < 768 ? 64 : 96;
        const col = Math.floor(lx / cell);
        const row = Math.floor(ly / cell);
        const key = `${col}:${row}`;
        if (key !== lastTileKey) {
          lastTileKey = key;
          tileHovers.set(key, { key, col, row, strength: 1, born: performance.now() });
        }
      }
      wake();
    };

    const onPointerLeave = () => {
      pointerX = -1e5;
      pointerY = -1e5;
      lastTileKey = "";
    };

    const onPointerDown = (event: PointerEvent) => {
      if (displayP < 0.92) return;
      if ((event.target as HTMLElement).closest("a,button,form")) return;
      const rect = stage.getBoundingClientRect();
      shockRing = { x: event.clientX - rect.left, y: event.clientY - rect.top, t: performance.now() };
      wake();
    };

    measure();
    targetP = readTargetProgress();
    displayP = targetP;
    wake();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);
    stage.addEventListener("pointerdown", onPointerDown);

    const ro = new ResizeObserver(() => {
      measure();
      wake();
    });
    ro.observe(stage);

    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      measure();
      wake();
    });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("pointerdown", onPointerDown);
      headerHost?.setAttribute("data-polarity", "dark");
      headerHost?.setAttribute("data-transition", "false");
    };
  }, [reducedMotion]);

  const jumpToStop = (stop: number) => {
    const track = trackRef.current;
    if (!track) return;
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: Math.round(trackTop + maxScroll * stop),
      behavior: "smooth",
    });
  };

  if (reducedMotion) {
    return <ReducedMotionLanding {...props} />;
  }

  return (
    <div ref={trackRef} className={styles.scrollTrack}>
      {/* Invisible chapter anchors matching exact scroll stops so hash links land accurately */}
      {FILM_CHAPTERS.map((chapter) => (
        <span
          key={chapter.id}
          id={chapter.id}
          className={styles.anchor}
          style={{ top: `calc(${(chapter.stop * 100).toFixed(2)}% - ${chapter.stop > 0 ? "0px" : "0px"})` }}
          aria-hidden="true"
        />
      ))}

      <div ref={stageRef} className={styles.stage}>
        {/* Single DPR-scaled 2D Canvas powering grid wave, rail morph, apertures, halftone dots & grain */}
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

        {/* Chapter 0: Ledger Identity & Primary Conversion CTA */}
        <div ref={heroLayerRef} className={styles.layer}>
          <div className={`${styles.heroInner} ${styles.interactive}`}>
            <p className={styles.heroLockup} aria-hidden="true">
              <MergeForkIcon className={styles.heroMark} />
              <span>
                <span className="text-white">Open</span>
                <span className="text-green">Score</span>
              </span>
            </p>
            <h1 id="landing-title" className={styles.heroSubtitle}>
              Global rankings for <span className="text-green no-break">open-source</span> contributors.
            </h1>
            <div className={styles.heroActions}>
              {heroCta}
              <button
                type="button"
                className={`${styles.heroSecondary}`}
                onClick={() => jumpToStop(FILM_CHAPTERS[1].stop)}
              >
                Watch the flow ↓
              </button>
            </div>
            {!authConfigured ? (
              <p className={styles.heroAuthNote}>
                GitHub sign-in is not configured in this environment.
              </p>
            ) : null}
          </div>

          <a
            ref={heroScrollCueRef}
            href="#workflow"
            className={`${styles.scrollCue} ${styles.interactive}`}
            aria-label="Scroll through OpenScore"
            onClick={(event) => {
              event.preventDefault();
              jumpToStop(FILM_CHAPTERS[1].stop);
            }}
          >
            <span className={styles.scrollCueDesktop}>
              <MouseScrollIcon />
            </span>
            <span className={styles.scrollCueMobile} aria-hidden="true">↓</span>
            <span>Scroll</span>
          </a>
        </div>

        {/* Chapter 1: 4-Node Continuous Flow Rail */}
        <div ref={flowLayerRef} className={styles.layer} style={{ opacity: 0, visibility: "hidden" }}>
          <div className={styles.flowInner}>
            <h2 className={styles.chapterTitle}>
              From merged PR to <span className="text-green">verified rank.</span>
            </h2>
            <div className={styles.flowRail} aria-label="Submission flow">
              {FILM_NODES.map((node, index) => (
                <div
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[index] = el;
                  }}
                  className={styles.flowNode}
                  data-on={index === 0 ? "true" : "false"}
                >
                  <span className={styles.flowStep}>{node.step}</span>
                  <div
                    ref={(el) => {
                      nodeCircleRefs.current[index] = el;
                    }}
                    className={styles.flowCircle}
                    aria-hidden="true"
                  >
                    <NodeIcon index={index} />
                  </div>
                  <span className={styles.flowLabel}>{node.label}</span>
                </div>
              ))}
            </div>
            <div className={styles.flowCaptionSlot} aria-live="polite">
              <div className={styles.flowCaptionInner}>
                {FILM_NODES.map((node, index) => (
                  <p
                    key={node.id}
                    ref={(el) => {
                      captionRefs.current[index] = el;
                    }}
                    className={styles.flowCaption}
                    style={{
                      position: "absolute",
                      insetInline: 0,
                      opacity: index === 0 ? 1 : 0,
                      transform: index === 0 ? "translate3d(0,0,0)" : "translate3d(0,8px,0)",
                      transition: "opacity 220ms cubic-bezier(0.32, 0.72, 0, 1), transform 220ms cubic-bezier(0.32, 0.72, 0, 1)",
                    }}
                  >
                    {node.caption}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Chapter 2: Three Verifiable Fairness Seals (uniform 6px stroke-drawn SVG) */}
        <div ref={fairLayerRef} className={styles.layer} style={{ opacity: 0, visibility: "hidden" }}>
          <div className={styles.fairInner}>
            <h2 className={styles.chapterTitle}>
              Built for <span className="text-green">verifiable</span> fairness.
            </h2>
            <div ref={fairRuleRef} className={styles.fairRule} aria-hidden="true" />
            <div className={styles.fairGrid}>
              {FILM_SEALS.map((seal, index) => (
                <article key={seal.id} className={styles.fairCol}>
                  {index > 0 ? (
                    <span
                      ref={(el) => {
                        dividerRefs.current[index - 1] = el;
                      }}
                      className={styles.fairDivider}
                      aria-hidden="true"
                    />
                  ) : null}
                  <div
                    ref={(el) => {
                      sealWrapRefs.current[index] = el;
                    }}
                    className={styles.fairSeal}
                  >
                    <SealGlyph
                      id={seal.id}
                      svgRef={(el) => {
                        sealSvgRefs.current[index] = el;
                      }}
                    />
                  </div>
                  <h3 className={styles.fairTitle}>{seal.title}</h3>
                  <p className={styles.fairSub}>{seal.sub}</p>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Chapter 3: Full-bleed Phosphor Polarity Inversion (clipped to exact Canvas aperture!) */}
        <div ref={proofLayerRef} className={styles.proofLayer} style={{ visibility: "hidden", clipPath: "circle(0px at 50% 50%)" }}>
          <div ref={proofInnerRef} className={styles.proofInner}>
            <h2 ref={shipRef} className={styles.shipText}>
              Ship code.
            </h2>
            <p ref={proveRef} className={styles.provePill}>
              Prove it.
            </p>
            <div ref={proofRuleRef} className={styles.proofRule} aria-hidden="true" />
            <p ref={proofMetaRef} className={styles.proofMeta}>
              Independent · Auditable · Open source
            </p>
          </div>
        </div>

        {/* Chapter 4: Obsidian Aperture + Access Request Finale + Interactive Halftone Wordmark */}
        <div ref={finaleLayerRef} className={styles.finaleLayer} style={{ visibility: "hidden", clipPath: "circle(0px at 50% 50%)" }}>
          <div ref={finaleCenterRef} className={styles.finaleCenter}>
            <h2 className={styles.finaleLockup}>
              Ready to prove your <span className="text-green">PRs?</span>
            </h2>
            <p className={styles.finaleLead}>
              Connect GitHub to enter the workspace and build a verifiable public rank.
            </p>
            <div className={styles.finaleActions}>
              {finaleCta}
              <Link className={styles.heroSecondary} href="/how-it-works">
                Inspect scoring rules →
              </Link>
            </div>
            {!authConfigured ? (
              <p className={styles.heroAuthNote}>
                GitHub sign-in is not configured in this environment.
              </p>
            ) : null}
          </div>

          <div ref={finaleFooterRef} className={styles.finaleFooterBar}>
            <span>Verified open-source competition</span>
            <nav className={styles.finaleFooterNav} aria-label="Footer">
              <Link href="/app">Workspace</Link>
              <Link href="/league" prefetch={false}>League</Link>
              <Link href="/how-it-works">How it works</Link>
              <a href={repoUrl}>GitHub</a>
              <button
                type="button"
                className={styles.finaleBackTop}
                onClick={() => jumpToStop(0)}
              >
                Back to top
              </button>
            </nav>
          </div>
        </div>

        {/* Interactive pointer zone strictly over the bottom halftone wordmark */}
        <div ref={hitZoneRef} className={styles.halftoneHitZone} aria-hidden="true" />
      </div>

      {/* Minimal right-edge chapter scrubber (desktop) */}
      <nav ref={chapterRailRef} className={styles.chapterRail} data-polarity="dark" aria-label="Page chapters">
        {FILM_CHAPTERS.map((chapter, idx) => (
          <button
            key={chapter.id}
            ref={(el) => {
              railTickRefs.current[idx] = el;
            }}
            type="button"
            className={styles.railTick}
            aria-current={idx === 0 ? "step" : undefined}
            aria-label={`Jump to ${chapter.label}`}
            onClick={() => jumpToStop(chapter.stop)}
          >
            <span className={styles.railTickLabel}>{chapter.label}</span>
            <span className={styles.railTickBar} aria-hidden="true" />
          </button>
        ))}
      </nav>
    </div>
  );
}
