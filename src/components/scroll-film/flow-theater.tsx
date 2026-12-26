"use client";

import { useEffect, useRef } from "react";
import {
  CheckShieldIcon,
  FileDiffIcon,
  GitCommitIcon,
  IssueCircleIcon,
  LockIcon,
  MessageSquareIcon,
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

/**
 * Single continuous looping S-curve roadmap in 1440 x 2140 virtual world coordinates.
 * Passes dead-center through the four milestone badges:
 *   01 (610, 400)  ->  loop curl  ->  02 (830, 845)  ->  03 (610, 1300)  ->  04 (830, 1755)  ->  exit (720, 2065)
 */
const ROADMAP_PATH_D =
  "M -20 265 " +
  "C 220 205, 510 240, 610 400 " +
  "C 685 520, 745 585, 725 650 " +
  "C 708 705, 625 700, 625 645 " +
  "C 625 590, 740 590, 810 720 " +
  "C 835 765, 830 815, 830 845 " +
  "C 830 1000, 710 1075, 650 1125 " +
  "C 585 1178, 610 1245, 610 1300 " +
  "C 610 1445, 760 1500, 815 1615 " +
  "C 832 1652, 830 1705, 830 1755 " +
  "C 830 1915, 745 1965, 720 2065";

const ROADMAP_NODES = [
  { xPct: (610 / 1440) * 100, yPct: (400 / 2140) * 100, copySide: "right" as const },
  { xPct: (830 / 1440) * 100, yPct: (845 / 2140) * 100, copySide: "left" as const },
  { xPct: (610 / 1440) * 100, yPct: (1300 / 2140) * 100, copySide: "right" as const },
  { xPct: (830 / 1440) * 100, yPct: (1755 / 2140) * 100, copySide: "left" as const },
] as const;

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

/**
 * Seamless winding S-curve roadmap for Chapter 1.
 * The camera glides smoothly along the ribbon so each milestone node, its text, and its
 * architectural screen preview frame cleanly in the open canvas with zero overlap or seams.
 */
export function FlowTheater({
  handleRef,
  onJumpToStop,
}: {
  handleRef: React.MutableRefObject<FlowTheaterHandle | null>;
  onJumpToStop: (stop: number) => void;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const glowPathRef = useRef<SVGPathElement>(null);
  const headDotRef = useRef<SVGCircleElement>(null);
  const pathLenRef = useRef(0);

  const badgeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pulseRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const copyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const screenRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mobile vertical roadmap refs
  const mobFillRef = useRef<HTMLSpanElement>(null);
  const mobBadgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mobStepRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Internal micro-screen refs (desktop)
  const oldHandleRef = useRef<HTMLSpanElement>(null);
  const newHandleRef = useRef<HTMLSpanElement>(null);
  const idWireFillRef = useRef<HTMLSpanElement>(null);
  const urlTextRef = useRef<HTMLSpanElement>(null);
  const inspectBtnRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const gateWrapRef = useRef<HTMLDivElement>(null);
  const scanLineRef = useRef<HTMLDivElement>(null);
  const gateRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gateCountRef = useRef<HTMLSpanElement>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tiePillRef = useRef<HTMLSpanElement>(null);

  const lastUrlLenRef = useRef(-1);
  const lastPassedRef = useRef(-1);

  useEffect(() => {
    const measureLen = () => {
      if (pathRef.current) {
        const len = pathRef.current.getTotalLength();
        pathLenRef.current = len;
        pathRef.current.style.strokeDasharray = `${len}`;
        if (glowPathRef.current) glowPathRef.current.style.strokeDasharray = `${len}`;
      }
    };
    measureLen();

    handleRef.current = {
      apply: (ft: FlowTheaterState, retract: number) => {
        const isMobile = window.innerWidth < 900;
        const pProg = ft.pathProgress;

        if (!isMobile) {
          // Draw glowing S-curve ribbon from exact SVG path length
          const len = pathLenRef.current || pathRef.current?.getTotalLength() || 2400;
          pathLenRef.current = len;
          const offset = len * (1 - pProg);
          if (pathRef.current) {
            pathRef.current.style.strokeDasharray = `${len}`;
            pathRef.current.style.strokeDashoffset = offset.toFixed(1);
          }
          if (glowPathRef.current) {
            glowPathRef.current.style.strokeDasharray = `${len}`;
            glowPathRef.current.style.strokeDashoffset = offset.toFixed(1);
          }
          if (headDotRef.current && pathRef.current) {
            const pt = pathRef.current.getPointAtLength(len * pProg);
            headDotRef.current.setAttribute("cx", pt.x.toFixed(1));
            headDotRef.current.setAttribute("cy", pt.y.toFixed(1));
            headDotRef.current.style.opacity = pProg > 0.01 && pProg < 0.995 ? "1" : "0";
          }

          // Lock camera directly to the glowing SVG ribbon tip's REAL vertical position so
          // every milestone (01, 02, 03, 04) sits centered at ~48% viewport height right as the tip touches it!
          const vp = viewportRef.current;
          const world = worldRef.current;
          if (cameraRef.current && vp && world && pathRef.current) {
            const vpH = vp.clientHeight || window.innerHeight - 68;
            const worldH = world.offsetHeight || 1600;
            const maxPan = Math.max(0, worldH - vpH + 40);
            const pt = pathRef.current.getPointAtLength(len * pProg);
            const tipScreenY = (pt.y / 2140) * worldH;
            const targetCamY = tipScreenY - vpH * 0.48;
            const exitLift = retract * 42;
            const camY = -Math.max(0, Math.min(maxPan, targetCamY)) - exitLift;
            cameraRef.current.style.transform = `translate3d(0, ${camY.toFixed(1)}px, 0)`;
          }

          // Nodes, alternating copy & architectural screen previews
          for (let i = 0; i < 4; i += 1) {
            const rev = ft.nodeReveals[i];
            const on = rev >= 0.45;
            const badge = badgeRefs.current[i];
            if (badge && badge.dataset.on !== (on ? "true" : "false")) {
              badge.dataset.on = on ? "true" : "false";
            }
            const pulse = pulseRefs.current[i];
            if (pulse) {
              const pu = ft.nodePulses[i];
              pulse.style.opacity = pu > 0.01 && pu < 0.99 ? ((1 - pu) * 0.65).toFixed(3) : "0";
              pulse.style.transform = `scale(${(1 + pu * 0.62).toFixed(3)})`;
            }

            const copySide = ROADMAP_NODES[i].copySide;
            const dir = copySide === "right" ? 1 : -1;
            const copyEl = copyRefs.current[i];
            if (copyEl) {
              const cOp = clamp(0.22 + rev * 0.78);
              copyEl.style.opacity = cOp.toFixed(3);
              copyEl.style.transform = `translate3d(${((1 - rev) * 18 * dir).toFixed(1)}px, -50%, 0)`;
            }
            const scrEl = screenRefs.current[i];
            if (scrEl) {
              const sOp = clamp(0.16 + rev * 0.84);
              scrEl.style.opacity = sOp.toFixed(3);
              scrEl.style.transform = `translate3d(${((1 - rev) * 22 * -dir).toFixed(1)}px, -50%, 0) scale(${lerp(0.95, 1, rev).toFixed(4)})`;
            }
          }
        } else {
          // Mobile vertical camera pan along compact left-rail roadmap
          if (mobFillRef.current) {
            mobFillRef.current.style.transform = `scaleY(${pProg.toFixed(4)})`;
          }
          const vp = viewportRef.current;
          const cam = cameraRef.current;
          if (vp && cam) {
            const vpH = vp.clientHeight || window.innerHeight;
            const maxPan = Math.max(0, cam.scrollHeight - vpH + 40);
            const pan = lerp(0, maxPan, clamp((pProg - 0.08) / 0.86));
            cam.style.transform = `translate3d(0, ${(-pan - retract * 36).toFixed(1)}px, 0)`;
          }
          for (let i = 0; i < 4; i += 1) {
            const rev = ft.nodeReveals[i];
            const b = mobBadgeRefs.current[i];
            if (b && b.dataset.on !== (rev >= 0.45 ? "true" : "false")) {
              b.dataset.on = rev >= 0.45 ? "true" : "false";
            }
            const st = mobStepRefs.current[i];
            if (st) {
              st.style.opacity = clamp(0.35 + rev * 0.65).toFixed(3);
            }
          }
        }

        // Screen 01: Crisp handle rename morph (tight mid-window crossfade so names never collide)
        if (oldHandleRef.current && newHandleRef.current) {
          const m = ft.idMorph;
          const outOp = clamp(1 - m * 2.1);
          const inOp = clamp((m - 0.45) * 2.0);
          oldHandleRef.current.style.opacity = outOp.toFixed(3);
          oldHandleRef.current.style.transform = `translate3d(0, ${(-m * 14).toFixed(1)}px, 0)`;
          newHandleRef.current.style.opacity = inOp.toFixed(3);
          newHandleRef.current.style.transform = `translate3d(0, ${((1 - m) * 14).toFixed(1)}px, 0)`;
        }
        if (idWireFillRef.current) {
          idWireFillRef.current.style.transform = `scaleX(${clamp(0.18 + ft.idMorph * 0.82).toFixed(4)})`;
        }

        // Screen 02: Typewriter PR URL + press + 6-tab reveal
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
          const lu = clamp((ft.tabsReveal - i * 0.1) / 0.45);
          tab.style.opacity = lu.toFixed(3);
          tab.style.transform = `translate3d(0, ${((1 - lu) * 8).toFixed(1)}px, 0)`;
        }

        // Screen 03: Scroll-driven laser scanline passing 4 gates
        if (scanLineRef.current && gateWrapRef.current) {
          const boxH = gateWrapRef.current.offsetHeight || 160;
          const vis = ft.scanlineY > 0.02 && ft.scanlineY < 0.99;
          scanLineRef.current.style.opacity = vis ? "1" : "0";
          scanLineRef.current.style.transform = `translate3d(0, ${(ft.scanlineY * (boxH - 2)).toFixed(1)}px, 0)`;
        }
        for (let i = 0; i < 4; i += 1) {
          const row = gateRowRefs.current[i];
          if (!row) continue;
          const pass = ft.gatePasses[i] >= 0.75;
          if (row.dataset.passed !== (pass ? "true" : "false")) {
            row.dataset.passed = pass ? "true" : "false";
          }
        }
        if (gateCountRef.current && ft.passedCount !== lastPassedRef.current) {
          lastPassedRef.current = ft.passedCount;
          gateCountRef.current.textContent = `${ft.passedCount}/4 passed`;
        }

        // Screen 04: League tie bars + #1 = #1 badge
        for (let i = 0; i < LEAGUE_SPECIMEN.length; i += 1) {
          const bar = barRefs.current[i];
          if (!bar) continue;
          const ru = clamp((ft.leagueBars - i * 0.08) / 0.68);
          bar.style.transform = `scaleX(${(LEAGUE_SPECIMEN[i].width * ru).toFixed(4)})`;
        }
        if (tiePillRef.current) {
          const t = ft.tieLock;
          tiePillRef.current.style.opacity = clamp(t * 1.3).toFixed(3);
          tiePillRef.current.style.transform = `translate3d(0, ${((1 - t) * 8).toFixed(1)}px, 0) scale(${lerp(0.9, 1, t).toFixed(4)})`;
        }
      },
      getGeometry: (stageRect: DOMRect) => ({
        badgeCenters: [],
        deckAnchor: { x: stageRect.width * 0.5, y: stageRect.height * 0.5 },
        deckTopRect: {
          left: stageRect.width * 0.1,
          right: stageRect.width * 0.9,
          top: stageRect.height * 0.5,
          cy: stageRect.height * 0.5,
        },
      }),
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef]);

  return (
    <div ref={viewportRef} className={styles.viewport}>
      <div ref={cameraRef} className={styles.camera}>
        {/* DESKTOP: Continuous looping S-curve roadmap directly on the ledger plane */}
        <div ref={worldRef} className={styles.world}>
          <div className={styles.head}>
            <h2 className={styles.headTitle}>
              From merged PR to
              <br />
              <span className="text-green">verified rank.</span>
            </h2>
            <p className={styles.headSub}>Four steps, one verifiable league.</p>
          </div>

          <svg className={styles.curveSvg} viewBox="0 0 1440 2140" preserveAspectRatio="none" aria-hidden="true">
            <path className={styles.curveBase} d={ROADMAP_PATH_D} />
            <path ref={glowPathRef} className={styles.curveGlow} d={ROADMAP_PATH_D} />
            <path ref={pathRef} className={styles.curveFill} d={ROADMAP_PATH_D} />
            <circle ref={headDotRef} r="10" fill="#7eed84" opacity="0" />
          </svg>

          {ROADMAP_NODES.map((pos, i) => {
            const node = FILM_NODES[i];
            const isCopyRight = pos.copySide === "right";
            return (
              <div key={node.id}>
                <button
                  ref={(el) => {
                    badgeRefs.current[i] = el;
                  }}
                  type="button"
                  className={styles.nodeBadge}
                  style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
                  data-on={i === 0 ? "true" : "false"}
                  aria-label={`Step ${node.step}: ${node.label}`}
                  onClick={() => onJumpToStop(TIMELINE.nodeHits[i] + 0.015)}
                >
                  <span
                    ref={(el) => {
                      pulseRefs.current[i] = el;
                    }}
                    className={styles.nodePulse}
                    aria-hidden="true"
                  />
                  {node.step}
                </button>

                <div
                  ref={(el) => {
                    copyRefs.current[i] = el;
                  }}
                  className={`${styles.copyBlock} ${isCopyRight ? styles.copyRight : styles.copyLeft}`}
                  style={{ top: `${pos.yPct}%`, opacity: i === 0 ? 1 : 0.22 }}
                >
                  <h3 className={styles.copyTitle}>{node.label}</h3>
                  <p className={styles.copyText}>{node.caption}</p>
                </div>

                <div
                  ref={(el) => {
                    screenRefs.current[i] = el;
                  }}
                  className={`${styles.screenSlot} ${isCopyRight ? styles.screenLeft : styles.screenRight}`}
                  style={{ top: `${pos.yPct}%`, opacity: i === 0 ? 1 : 0.16 }}
                >
                  {i === 0 ? (
                    <div className={styles.screen}>
                      <div className={styles.screenBar}>
                        <span>openscore / auth / github</span>
                        <span className={styles.screenBarTag}>PKCE</span>
                      </div>
                      <div className={styles.screenBody}>
                        <div className={styles.idGrid}>
                          <div className={styles.idBox}>
                            <span className={styles.idMicro}>GitHub handle</span>
                            <div className={styles.idSwap}>
                              <span ref={oldHandleRef} className={styles.idSwapLine}>@old-handle</span>
                              <span ref={newHandleRef} className={styles.idSwapLine} style={{ opacity: 0 }}>@new-handle</span>
                            </div>
                          </div>
                          <span className={styles.idWire} aria-hidden="true">
                            <span ref={idWireFillRef} className={styles.idWireFill} />
                          </span>
                          <div className={`${styles.idBox} ${styles.idBoxAccent}`}>
                            <span className={styles.idMicro}>OpenScore key</span>
                            <span className={styles.idKey}>
                              <LockIcon style={{ width: 13, height: 13 }} />
                              numeric ID
                            </span>
                          </div>
                        </div>
                        <div className={styles.pillRow}>
                          <span className={styles.microPill}>HTTP-only cookie</span>
                          <span className={styles.microPill}>AES-256-GCM</span>
                        </div>
                      </div>
                    </div>
                  ) : i === 1 ? (
                    <div className={styles.screen}>
                      <div className={styles.screenBar}>
                        <span>openscore / app</span>
                        <span className={styles.screenBarTag}>Public PR</span>
                      </div>
                      <div className={styles.screenBody}>
                        <div className={styles.urlRow}>
                          <div className={styles.urlBox}>
                            <span ref={urlTextRef} />
                            <span className={styles.caret} aria-hidden="true" />
                          </div>
                          <button ref={inspectBtnRef} type="button" className={styles.inspectBtn} tabIndex={-1}>
                            Inspect PR
                          </button>
                        </div>
                        <div className={styles.tabGrid}>
                          {INSPECTOR_TABS.map(({ label, Icon }, idx) => (
                            <span
                              key={label}
                              ref={(el) => {
                                tabRefs.current[idx] = el;
                              }}
                              className={styles.tabChip}
                              style={{ opacity: 0 }}
                            >
                              <Icon style={{ width: 12, height: 12, color: "var(--color-accent)" }} />
                              <span>{label}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : i === 2 ? (
                    <div className={styles.screen}>
                      <div className={styles.screenBar}>
                        <span>verifier / eligibility-gates</span>
                        <span ref={gateCountRef} className={`${styles.screenBarTag} tabular-nums`}>0/4 passed</span>
                      </div>
                      <div className={styles.screenBody}>
                        <div ref={gateWrapRef} className={styles.gateWrap}>
                          <div ref={scanLineRef} className={styles.scanLine} aria-hidden="true" />
                          {VERIFY_GATES.map((gate, idx) => (
                            <div
                              key={gate.expr}
                              ref={(el) => {
                                gateRowRefs.current[idx] = el;
                              }}
                              className={styles.gateRow}
                              data-passed="false"
                            >
                              <span className={styles.gateLeft}>
                                <span className={styles.gateCheck} aria-hidden="true">✓</span>
                                <span>{gate.expr}</span>
                              </span>
                              <span className={styles.gateTag}>{gate.tag}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className={styles.screen}>
                      <div className={styles.screenBar}>
                        <span>openscore / league</span>
                        <span className={styles.screenBarTag}>Illustrative</span>
                      </div>
                      <div className={styles.screenBody}>
                        <div className={styles.leagueList}>
                          {LEAGUE_SPECIMEN.map((row, idx) => (
                            <div key={row.name} className={`${styles.leagueRow} ${row.tied ? styles.leagueRowTied : ""}`}>
                              <span className={styles.leagueRank}>{row.rank}</span>
                              <span className={styles.leagueName}>{row.name}</span>
                              <span className={styles.leagueTrack} aria-hidden="true">
                                <span
                                  ref={(el) => {
                                    barRefs.current[idx] = el;
                                  }}
                                  className={styles.leagueFill}
                                  style={{ transform: "scaleX(0)" }}
                                />
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className={styles.tieRow}>
                          <span ref={tiePillRef} className={styles.tiePill} style={{ opacity: 0 }}>
                            #1 = #1 · Shared rank
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* MOBILE: Clean left-rail vertical roadmap (zero overlap at 360px!) */}
        <div className={styles.mobileList}>
          <h2 className={styles.mobileHeadTitle}>
            From merged PR to <span className="text-green">verified rank.</span>
          </h2>
          <div className={styles.mobileRailTrack} aria-hidden="true">
            <span ref={mobFillRef} className={styles.mobileRailFill} />
          </div>

          {FILM_NODES.map((node, i) => (
            <div
              key={node.id}
              ref={(el) => {
                mobStepRefs.current[i] = el;
              }}
              className={styles.mobileStep}
            >
              <span
                ref={(el) => {
                  mobBadgeRefs.current[i] = el;
                }}
                className={styles.mobileNode}
                data-on={i === 0 ? "true" : "false"}
              >
                {node.step}
              </span>
              <h3 className={styles.mobileTitle}>{node.label}</h3>
              <p className={styles.mobileDesc}>{node.caption}</p>
              <div className={styles.screen}>
                <div className={styles.screenBar}>
                  <span>
                    {i === 0 ? "openscore / auth" : i === 1 ? "openscore / app" : i === 2 ? "verifier / gates" : "openscore / league"}
                  </span>
                  <span className={styles.screenBarTag}>
                    {i === 0 ? "PKCE" : i === 1 ? "Public PR" : i === 2 ? "Rules v1" : "Illustrative"}
                  </span>
                </div>
                <div className={styles.screenBody}>
                  {i === 0 ? (
                    <div className={styles.pillRow}>
                      <span className={styles.microPill}>@handle → numeric ID</span>
                      <span className={styles.microPill}>HTTP-only cookie</span>
                    </div>
                  ) : i === 1 ? (
                    <div className={styles.tabGrid}>
                      {INSPECTOR_TABS.map(({ label, Icon }) => (
                        <span key={label} className={styles.tabChip}>
                          <Icon style={{ width: 12, height: 12, color: "var(--color-accent)" }} />
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  ) : i === 2 ? (
                    <div className={styles.gateWrap}>
                      {VERIFY_GATES.map((gate) => (
                        <div key={gate.expr} className={styles.gateRow} data-passed="true">
                          <span className={styles.gateLeft}>
                            <span className={styles.gateCheck} aria-hidden="true">✓</span>
                            <span>{gate.expr}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={styles.leagueList}>
                      {LEAGUE_SPECIMEN.map((row) => (
                        <div key={row.name} className={`${styles.leagueRow} ${row.tied ? styles.leagueRowTied : ""}`}>
                          <span className={styles.leagueRank}>{row.rank}</span>
                          <span className={styles.leagueName}>{row.name}</span>
                          <span className={styles.leagueTrack} aria-hidden="true">
                            <span className={styles.leagueFill} style={{ transform: `scaleX(${row.width})` }} />
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Static editorial 2×2 roadmap for `prefers-reduced-motion: reduce`. */
export function ReducedFlowTheater() {
  return (
    <div className={styles.reducedWrap}>
      <h2 id="workflow-heading" className={styles.headTitle}>
        From merged PR to <span className="text-green">verified rank.</span>
      </h2>
      <div className={styles.reducedGrid}>
        {FILM_NODES.map((node, i) => (
          <div key={node.id} className={styles.reducedStep}>
            <div className={styles.reducedStepHead}>
              <span className={styles.reducedNum}>{node.step}</span>
              <h3 className={styles.copyTitle}>{node.label}</h3>
            </div>
            <p className={styles.copyText}>{node.caption}</p>
            <div className={styles.screen}>
              <div className={styles.screenBar}>
                <span>
                  {i === 0 ? "openscore / auth / github" : i === 1 ? "openscore / app" : i === 2 ? "verifier / eligibility-gates" : "openscore / league"}
                </span>
                <span className={styles.screenBarTag}>
                  {i === 0 ? "PKCE" : i === 1 ? "Public PR" : i === 2 ? "Rules v1" : "Illustrative"}
                </span>
              </div>
              <div className={styles.screenBody}>
                {i === 0 ? (
                  <div className={styles.pillRow}>
                    <span className={styles.microPill}>@handle → numeric ID</span>
                    <span className={styles.microPill}>HTTP-only cookie</span>
                    <span className={styles.microPill}>AES-256-GCM</span>
                  </div>
                ) : i === 1 ? (
                  <>
                    <div className={styles.urlBox}>{PR_TEMPLATE_URL}</div>
                    <div className={styles.tabGrid}>
                      {INSPECTOR_TABS.map(({ label, Icon }) => (
                        <span key={label} className={styles.tabChip}>
                          <Icon style={{ width: 12, height: 12, color: "var(--color-accent)" }} />
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  </>
                ) : i === 2 ? (
                  <div className={styles.gateWrap}>
                    {VERIFY_GATES.map((gate) => (
                      <div key={gate.expr} className={styles.gateRow} data-passed="true">
                        <span className={styles.gateLeft}>
                          <span className={styles.gateCheck} aria-hidden="true">✓</span>
                          <span>{gate.expr}</span>
                        </span>
                        <span className={styles.gateTag}>{gate.tag}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.leagueList}>
                    {LEAGUE_SPECIMEN.map((row) => (
                      <div key={row.name} className={`${styles.leagueRow} ${row.tied ? styles.leagueRowTied : ""}`}>
                        <span className={styles.leagueRank}>{row.rank}</span>
                        <span className={styles.leagueName}>{row.name}</span>
                        <span className={styles.leagueTrack} aria-hidden="true">
                          <span className={styles.leagueFill} style={{ transform: `scaleX(${row.width})` }} />
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
