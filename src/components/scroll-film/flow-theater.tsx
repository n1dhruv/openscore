"use client";

import { useEffect, useRef } from "react";
import {
  CheckShieldIcon,
  FileDiffIcon,
  GitCommitIcon,
  GitHubIcon,
  IssueCircleIcon,
  LockIcon,
  MergeForkIcon,
  MessageSquareIcon,
  PullRequestIcon,
  SearchIcon,
} from "@/components/icons";
import {
  FILM_NODES,
  TIMELINE,
  clamp,
  lerp,
  type FlowTheaterState,
} from "./film-math";
import styles from "./flow-theater.module.css";

const PR_TEMPLATE_URL = "https://github.com/<owner>/<repo>/pull/<id>";

const VERIFY_GATES = [
  { expr: "author === signed_in_user", tag: "Authored" },
  { expr: "merged_by !== author", tag: "Independent" },
  { expr: "repo.visibility === public", tag: "External OSS" },
  { expr: "global_pr_id unique", tag: "1× credit" },
] as const;

const INSPECTOR_TABS = [
  { label: "Conversation", Icon: MessageSquareIcon },
  { label: "Issues", Icon: IssueCircleIcon },
  { label: "Commits", Icon: GitCommitIcon },
  { label: "Checks", Icon: CheckShieldIcon },
  { label: "Files", Icon: FileDiffIcon },
  { label: "Repo", Icon: SearchIcon },
] as const;

const LEAGUE_SPECIMEN = [
  { rank: "#1", name: "Member A", width: 0.92, tied: true },
  { rank: "#1", name: "Member B", width: 0.92, tied: true },
  { rank: "#3", name: "Member C", width: 0.72, tied: false },
  { rank: "#4", name: "Member D", width: 0.56, tied: false },
] as const;

export type FlowTheaterHandle = {
  apply: (ft: FlowTheaterState, retract: number) => void;
  getGeometry: (stageRect: DOMRect) => {
    badgeCenters: { x: number; y: number }[];
    deckAnchor: { x: number; y: number };
    deckTopRect: { left: number; right: number; top: number; cy: number };
  };
};

function StepIcon({ index }: { index: number }) {
  if (index === 0) return <GitHubIcon />;
  if (index === 1) return <PullRequestIcon />;
  if (index === 2) return <CheckShieldIcon />;
  return <MergeForkIcon />;
}

/**
 * Interactive 4-window scroll theater for Chapter 1.
 * Zero React re-renders per scroll frame: all transforms, border beams, typewriter chars,
 * CRT scanline sweeps, gate checks, and league tie-bars update straight through refs.
 */
export function FlowTheater({
  handleRef,
  onJumpToStop,
}: {
  handleRef: React.MutableRefObject<FlowTheaterHandle | null>;
  onJumpToStop: (stop: number) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const spineFillRef = useRef<HTMLSpanElement>(null);
  const stepItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const stepBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const winRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Window 01 refs
  const oldHandleRef = useRef<HTMLSpanElement>(null);
  const newHandleRef = useRef<HTMLSpanElement>(null);
  const idLinkFillRef = useRef<HTMLSpanElement>(null);

  // Window 02 refs
  const urlTextRef = useRef<HTMLSpanElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Window 03 refs
  const verifyWrapRef = useRef<HTMLDivElement>(null);
  const scanBeamRef = useRef<HTMLDivElement>(null);
  const gateRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const passedCounterRef = useRef<HTMLSpanElement>(null);

  // Window 04 refs
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tieBadgeRef = useRef<HTMLSpanElement>(null);

  const lastUrlLenRef = useRef(-1);
  const lastPassedRef = useRef(-1);

  useEffect(() => {
    handleRef.current = {
      apply: (ft: FlowTheaterState, retract: number) => {
        // Vertical spine fill linking steps 01 -> 04
        if (spineFillRef.current) {
          spineFillRef.current.style.transform = `scaleY(${clamp(ft.stepFloat / 3, 0, 1).toFixed(4)})`;
        }

        // Pipeline step states
        for (let i = 0; i < 4; i += 1) {
          const el = stepItemRefs.current[i];
          if (!el) continue;
          const state = i < ft.activeStep ? "done" : i === ft.activeStep ? "active" : "upcoming";
          if (el.dataset.state !== state) el.dataset.state = state;
        }

        // 3D perspective window deck poses
        for (let i = 0; i < 4; i += 1) {
          const win = winRefs.current[i];
          if (!win) continue;
          const wPose = ft.windows[i];
          const foldLift = retract * -46;
          const foldScale = lerp(1, 0.88, retract);
          const foldOpacity = lerp(1, 0, clamp(retract * 1.35));
          const finalOp = wPose.opacity * foldOpacity;

          win.style.opacity = finalOp.toFixed(4);
          win.style.zIndex = String(wPose.zIndex);
          win.style.transform =
            `translate3d(0, ${(wPose.translateY + foldLift).toFixed(2)}px, ${wPose.translateZ.toFixed(1)}px) ` +
            `rotateX(${wPose.rotateX.toFixed(2)}deg) scale(${(wPose.scale * foldScale).toFixed(4)})`;
          win.style.visibility = finalOp < 0.01 ? "hidden" : "visible";
          const isActive = i === ft.activeStep && retract < 0.25;
          win.dataset.active = isActive ? "true" : "false";
        }

        // Window 01: Handle rename morph locked to single numeric GitHub ID
        if (oldHandleRef.current && newHandleRef.current) {
          const m = ft.idMorph;
          oldHandleRef.current.style.opacity = (1 - m).toFixed(3);
          oldHandleRef.current.style.transform = `translate3d(0, ${(-m * 18).toFixed(1)}px, 0)`;
          newHandleRef.current.style.opacity = m.toFixed(3);
          newHandleRef.current.style.transform = `translate3d(0, ${((1 - m) * 18).toFixed(1)}px, 0)`;
        }
        if (idLinkFillRef.current) {
          idLinkFillRef.current.style.transform = `scaleX(${clamp(0.18 + ft.idMorph * 0.82).toFixed(4)})`;
        }

        // Window 02: Scroll-driven typewriter PR URL + Inspect button press + 6-tab reveal
        const chars = Math.round(ft.urlType * PR_TEMPLATE_URL.length);
        if (urlTextRef.current && chars !== lastUrlLenRef.current) {
          lastUrlLenRef.current = chars;
          urlTextRef.current.textContent = PR_TEMPLATE_URL.slice(0, chars);
        }
        if (inspectBtnRef.current) {
          inspectBtnRef.current.style.transform = `scale(${(1 - ft.inspectPress * 0.06).toFixed(4)})`;
        }
        for (let i = 0; i < INSPECTOR_TABS.length; i += 1) {
          const tab = tabRefs.current[i];
          if (!tab) continue;
          const localU = clamp((ft.tabsReveal - i * 0.1) / 0.45);
          tab.style.opacity = localU.toFixed(3);
          tab.style.transform = `translate3d(0, ${((1 - localU) * 10).toFixed(1)}px, 0)`;
        }

        // Window 03: Scroll-driven laser scanline sweeping across the 4 server gate checks
        if (scanBeamRef.current && verifyWrapRef.current) {
          const hBox = verifyWrapRef.current.offsetHeight || 200;
          const yPx = ft.scanlineY * (hBox - 2);
          const visible = ft.scanlineY > 0.02 && ft.scanlineY < 0.99;
          scanBeamRef.current.style.opacity = visible ? "1" : "0";
          scanBeamRef.current.style.transform = `translate3d(0, ${yPx.toFixed(1)}px, 0)`;
        }
        for (let i = 0; i < 4; i += 1) {
          const row = gateRowRefs.current[i];
          if (!row) continue;
          const passed = ft.gatePasses[i] >= 0.75;
          if (row.dataset.passed !== (passed ? "true" : "false")) {
            row.dataset.passed = passed ? "true" : "false";
          }
        }
        if (passedCounterRef.current && ft.passedCount !== lastPassedRef.current) {
          lastPassedRef.current = ft.passedCount;
          passedCounterRef.current.textContent = `${ft.passedCount}/4 gates passed`;
        }

        // Window 04: Equal-width #1 league bars + shared rank tie badge lock
        for (let i = 0; i < LEAGUE_SPECIMEN.length; i += 1) {
          const bar = barRefs.current[i];
          if (!bar) continue;
          const rowU = clamp((ft.leagueBars - i * 0.08) / 0.68);
          bar.style.transform = `scaleX(${(LEAGUE_SPECIMEN[i].width * rowU).toFixed(4)})`;
        }
        if (tieBadgeRef.current) {
          const t = ft.tieLock;
          tieBadgeRef.current.style.opacity = clamp(t * 1.3).toFixed(3);
          tieBadgeRef.current.style.transform = `translate3d(0, ${((1 - t) * 10).toFixed(1)}px, 0) scale(${lerp(0.88, 1, t).toFixed(4)})`;
        }
      },
      getGeometry: (stageRect: DOMRect) => {
        // Launch curved conduits cleanly from the RIGHT edge of each step row (never crossing text!)
        const badgeCenters = stepItemRefs.current.map((el) => {
          if (!el) return { x: stageRect.width * 0.36, y: stageRect.height * 0.5 };
          const r = el.getBoundingClientRect();
          return {
            x: r.right - stageRect.left,
            y: r.top - stageRect.top + r.height * 0.46,
          };
        });
        if (deckRef.current) {
          const dr = deckRef.current.getBoundingClientRect();
          return {
            badgeCenters,
            deckAnchor: {
              x: dr.left - stageRect.left,
              y: dr.top - stageRect.top + dr.height * 0.5,
            },
            deckTopRect: {
              left: dr.left - stageRect.left,
              right: dr.right - stageRect.left,
              top: dr.top - stageRect.top,
              cy: dr.top - stageRect.top + dr.height * 0.5,
            },
          };
        }
        return {
          badgeCenters,
          deckAnchor: { x: stageRect.width * 0.55, y: stageRect.height * 0.52 },
          deckTopRect: { left: stageRect.width * 0.45, right: stageRect.width * 0.9, top: stageRect.height * 0.3, cy: stageRect.height * 0.52 },
        };
      },
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const grid = gridRef.current;
    if (!grid) return;
    const rect = grid.getBoundingClientRect();
    const x = (((event.clientX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(1);
    const y = (((event.clientY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(1);
    grid.style.setProperty("--spot-x", `${x}%`);
    grid.style.setProperty("--spot-y", `${y}%`);
  };

  return (
    <div className={styles.theaterRoot} onPointerMove={handlePointerMove}>
      <div className={styles.theaterHeader}>
        <span className={styles.theaterKicker}>
          <span className={styles.theaterKickerDot} aria-hidden="true" />
          Live verification pipeline
        </span>
        <h2 className="section-title" style={{ margin: 0, fontSize: "clamp(1.75rem, 3.85vw, 3.25rem)", fontWeight: 780, letterSpacing: "-0.04em", lineHeight: 1.06 }}>
          From merged PR to <span className="text-green">verified rank.</span>
        </h2>
      </div>

      <div ref={gridRef} className={styles.theaterGrid}>
        <div className={styles.spotlight} aria-hidden="true" />

        {/* Left: Interactive vertical step pipeline */}
        <ul className={styles.stepList} aria-label="Verification pipeline steps">
          <span className={styles.stepSpineTrack} aria-hidden="true">
            <span ref={spineFillRef} className={styles.stepSpineFill} />
          </span>

          {FILM_NODES.map((node, index) => (
            <li key={node.id}>
              <button
                ref={(el) => {
                  stepItemRefs.current[index] = el;
                }}
                type="button"
                className={styles.stepItem}
                data-state={index === 0 ? "active" : "upcoming"}
                onClick={() => onJumpToStop(TIMELINE.nodeHits[index] + 0.025)}
              >
                <span
                  ref={(el) => {
                    stepBadgeRefs.current[index] = el;
                  }}
                  className={styles.stepBadge}
                  aria-hidden="true"
                >
                  <StepIcon index={index} />
                </span>
                <span className={styles.stepCopy}>
                  <span className={styles.stepTitleRow}>
                    <span className={styles.stepNum}>{node.step}</span>
                    <span className={styles.stepLabel}>{node.label}</span>
                  </span>
                  <p className={styles.stepDesc}>{node.caption}</p>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {/* Right: 3D stacked product window deck */}
        <div ref={deckRef} className={styles.deckOuter}>
          {/* WINDOW 01 — Identity & OAuth Handshake */}
          <div
            ref={(el) => {
              winRefs.current[0] = el;
            }}
            className={styles.winCard}
            data-active="true"
          >
            <span className={styles.winBeam} aria-hidden="true" />
            <div className={styles.winInner}>
              <div className={styles.scanlines} aria-hidden="true" />
              <div className={styles.winChrome}>
                <span className={styles.winChromeLeft}>
                  <span className={styles.winDots} aria-hidden="true">
                    <span className={`${styles.winDot} ${styles.winDotGreen}`} />
                    <span className={styles.winDot} />
                    <span className={styles.winDot} />
                  </span>
                  <span className={styles.winRoute}>openscore / auth / github</span>
                </span>
                <span className={`${styles.winBadge} ${styles.winBadgeAccent}`}>PKCE · S256</span>
              </div>

              <div className={styles.winBody}>
                <div className={styles.idStage}>
                  <div className={styles.idTile}>
                    <span className={styles.idTileLabel}>GitHub handle</span>
                    <div className={styles.idHandleSwap}>
                      <span ref={oldHandleRef} className={styles.idHandleLine}>@old-handle</span>
                      <span ref={newHandleRef} className={styles.idHandleLine} style={{ opacity: 0 }}>@renamed-handle</span>
                    </div>
                  </div>

                  <span className={styles.idLinkTrack} aria-hidden="true">
                    <span ref={idLinkFillRef} className={styles.idLinkFill} />
                  </span>

                  <div className={`${styles.idTile} ${styles.idTileLocked}`}>
                    <span className={styles.idTileLabel}>OpenScore key</span>
                    <span className={styles.idNumeric}>
                      <LockIcon style={{ width: 15, height: 15 }} />
                      <span>numeric ID</span>
                    </span>
                  </div>
                </div>

                <div className={styles.idMetaGrid}>
                  <span className={styles.metaPill}>HTTP-only cookie</span>
                  <span className={styles.metaPill}>AES-256-GCM</span>
                  <span className={`${styles.metaPill} ${styles.metaPillHideMobile}`}>8h session</span>
                </div>
              </div>

              <div className={styles.winFooter}>
                <span>Stable across username renames</span>
                <span className="text-green">01 · Identity</span>
              </div>
            </div>
          </div>

          {/* WINDOW 02 — PR Composer & 6-Tab Inspector */}
          <div
            ref={(el) => {
              winRefs.current[1] = el;
            }}
            className={styles.winCard}
            data-active="false"
            style={{ opacity: 0 }}
          >
            <span className={styles.winBeam} aria-hidden="true" />
            <div className={styles.winInner}>
              <div className={styles.scanlines} aria-hidden="true" />
              <div className={styles.winChrome}>
                <span className={styles.winChromeLeft}>
                  <span className={styles.winDots} aria-hidden="true">
                    <span className={`${styles.winDot} ${styles.winDotGreen}`} />
                    <span className={styles.winDot} />
                    <span className={styles.winDot} />
                  </span>
                  <span className={styles.winRoute}>openscore / app</span>
                </span>
                <span className={styles.winBadge}>Public PR URL</span>
              </div>

              <div className={styles.winBody}>
                <div className={styles.composerMini}>
                  <span className={styles.composerMiniLabel}>Paste any merged GitHub pull request link</span>
                  <div className={styles.composerMiniRow}>
                    <div className={styles.composerUrlBox}>
                      <span ref={urlTextRef} />
                      <span className={styles.urlCaret} aria-hidden="true" />
                    </div>
                    <button ref={inspectBtnRef} type="button" className={styles.miniInspectBtn} tabIndex={-1}>
                      Inspect PR
                    </button>
                  </div>
                  <div className={styles.inspectorTabs}>
                    {INSPECTOR_TABS.map(({ label, Icon }, idx) => (
                      <span
                        key={label}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        className={styles.inspectorTab}
                        style={{ opacity: 0 }}
                      >
                        <Icon style={{ width: 13, height: 13, color: "var(--color-accent)" }} />
                        <span>{label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.winFooter}>
                <span>Fixed api.github.com fetch host</span>
                <span className="text-green">02 · Workspace</span>
              </div>
            </div>
          </div>

          {/* WINDOW 03 — Server Verifier Terminal with Laser Scanline */}
          <div
            ref={(el) => {
              winRefs.current[2] = el;
            }}
            className={styles.winCard}
            data-active="false"
            style={{ opacity: 0 }}
          >
            <span className={styles.winBeam} aria-hidden="true" />
            <div className={styles.winInner}>
              <div className={styles.scanlines} aria-hidden="true" />
              <div className={styles.winChrome}>
                <span className={styles.winChromeLeft}>
                  <span className={styles.winDots} aria-hidden="true">
                    <span className={`${styles.winDot} ${styles.winDotGreen}`} />
                    <span className={styles.winDot} />
                    <span className={styles.winDot} />
                  </span>
                  <span className={styles.winRoute}>verifier / eligibility-gates</span>
                </span>
                <span className={`${styles.winBadge} ${styles.winBadgeAccent}`}>Rules v1</span>
              </div>

              <div className={styles.winBody}>
                <div ref={verifyWrapRef} className={styles.verifyWrap}>
                  <div ref={scanBeamRef} className={styles.scanBeam} aria-hidden="true" />
                  {VERIFY_GATES.map((gate, idx) => (
                    <div
                      key={gate.expr}
                      ref={(el) => {
                        gateRowRefs.current[idx] = el;
                      }}
                      className={styles.verifyRow}
                      data-passed="false"
                    >
                      <span className={styles.verifyLeft}>
                        <span className={styles.verifyCheck} aria-hidden="true">✓</span>
                        <span>{gate.expr}</span>
                      </span>
                      <span className={styles.verifyTag}>{gate.tag}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.winFooter}>
                <span ref={passedCounterRef} className="tabular-nums">0/4 gates passed</span>
                <span className="text-green">03 · Verify</span>
              </div>
            </div>
          </div>

          {/* WINDOW 04 — All-Time Global League Standings (Illustrative structure) */}
          <div
            ref={(el) => {
              winRefs.current[3] = el;
            }}
            className={styles.winCard}
            data-active="false"
            style={{ opacity: 0 }}
          >
            <span className={styles.winBeam} aria-hidden="true" />
            <div className={styles.winInner}>
              <div className={styles.scanlines} aria-hidden="true" />
              <div className={styles.winChrome}>
                <span className={styles.winChromeLeft}>
                  <span className={styles.winDots} aria-hidden="true">
                    <span className={`${styles.winDot} ${styles.winDotGreen}`} />
                    <span className={styles.winDot} />
                    <span className={styles.winDot} />
                  </span>
                  <span className={styles.winRoute}>openscore / league</span>
                </span>
                <span className={styles.winBadge}>Illustrative</span>
              </div>

              <div className={styles.winBody}>
                <div className={styles.leagueMini}>
                  {LEAGUE_SPECIMEN.map((row, idx) => (
                    <div
                      key={row.name}
                      className={`${styles.leagueRow} ${row.tied ? styles.leagueRowTied : ""}`}
                    >
                      <span className={styles.leagueRank}>{row.rank}</span>
                      <span className={styles.leagueName}>{row.name}</span>
                      <span className={styles.leagueBarTrack} aria-hidden="true">
                        <span
                          ref={(el) => {
                            barRefs.current[idx] = el;
                          }}
                          className={styles.leagueBarFill}
                          style={{ transform: "scaleX(0)" }}
                        />
                      </span>
                    </div>
                  ))}
                  <div className={styles.tieBadgeWrap}>
                    <span ref={tieBadgeRef} className={styles.tieBadge} style={{ opacity: 0 }}>
                      #1 = #1 · Equal work shares rank
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.winFooter}>
                <span>One all-time global table · No tie-breakers</span>
                <span className="text-green">04 · Rank</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Static 2×2 bento window showcase for `prefers-reduced-motion: reduce`. */
export function ReducedFlowTheater() {
  return (
    <div className={styles.theaterRoot}>
      <div className={styles.theaterHeader}>
        <h2 id="workflow-heading" className="section-title" style={{ margin: 0, fontSize: "clamp(1.75rem, 3.85vw, 3.25rem)", fontWeight: 780, letterSpacing: "-0.04em", lineHeight: 1.06 }}>
          From merged PR to <span className="text-green">verified rank.</span>
        </h2>
      </div>

      <div className={styles.reducedBento}>
        <div className={styles.reducedCardWrap}>
          <span className={styles.reducedCardHead}>01 · {FILM_NODES[0].label}</span>
          <div className={styles.reducedCardBox}>
            <div className={styles.winInner}>
              <div className={styles.winChrome}>
                <span className={styles.winRoute}>openscore / auth / github</span>
                <span className={`${styles.winBadge} ${styles.winBadgeAccent}`}>PKCE · S256</span>
              </div>
              <div className={styles.winBody}>
                <p className={styles.stepDesc}>{FILM_NODES[0].caption}</p>
                <div className={styles.idMetaGrid}>
                  <span className={styles.metaPill}>@handle → numeric ID</span>
                  <span className={styles.metaPill}>HTTP-only cookie</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.reducedCardWrap}>
          <span className={styles.reducedCardHead}>02 · {FILM_NODES[1].label}</span>
          <div className={styles.reducedCardBox}>
            <div className={styles.winInner}>
              <div className={styles.winChrome}>
                <span className={styles.winRoute}>openscore / app</span>
                <span className={styles.winBadge}>Public PR URL</span>
              </div>
              <div className={styles.winBody}>
                <div className={styles.composerUrlBox}>{PR_TEMPLATE_URL}</div>
                <div className={styles.inspectorTabs}>
                  {INSPECTOR_TABS.map(({ label, Icon }) => (
                    <span key={label} className={styles.inspectorTab}>
                      <Icon style={{ width: 13, height: 13, color: "var(--color-accent)" }} />
                      <span>{label}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.reducedCardWrap}>
          <span className={styles.reducedCardHead}>03 · {FILM_NODES[2].label}</span>
          <div className={styles.reducedCardBox}>
            <div className={styles.winInner}>
              <div className={styles.winChrome}>
                <span className={styles.winRoute}>verifier / eligibility-gates</span>
                <span className={`${styles.winBadge} ${styles.winBadgeAccent}`}>Rules v1</span>
              </div>
              <div className={styles.winBody}>
                <div className={styles.verifyWrap}>
                  {VERIFY_GATES.map((gate) => (
                    <div key={gate.expr} className={styles.verifyRow} data-passed="true">
                      <span className={styles.verifyLeft}>
                        <span className={styles.verifyCheck} aria-hidden="true">✓</span>
                        <span>{gate.expr}</span>
                      </span>
                      <span className={styles.verifyTag}>{gate.tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.reducedCardWrap}>
          <span className={styles.reducedCardHead}>04 · {FILM_NODES[3].label}</span>
          <div className={styles.reducedCardBox}>
            <div className={styles.winInner}>
              <div className={styles.winChrome}>
                <span className={styles.winRoute}>openscore / league</span>
                <span className={styles.winBadge}>Illustrative</span>
              </div>
              <div className={styles.winBody}>
                <div className={styles.leagueMini}>
                  {LEAGUE_SPECIMEN.map((row) => (
                    <div key={row.name} className={`${styles.leagueRow} ${row.tied ? styles.leagueRowTied : ""}`}>
                      <span className={styles.leagueRank}>{row.rank}</span>
                      <span className={styles.leagueName}>{row.name}</span>
                      <span className={styles.leagueBarTrack} aria-hidden="true">
                        <span className={styles.leagueBarFill} style={{ transform: `scaleX(${row.width})` }} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
