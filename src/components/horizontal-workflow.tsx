"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PullRequestIcon } from "@/components/icons";
import { workflowSteps } from "@/lib/scoring-spec";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Pinned GSAP ScrollTrigger section that translates vertical scrolling into smooth horizontal panels. */
export function HorizontalWorkflow() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".hscroll-pop", {
          y: 34,
          scale: 0.97,
          opacity: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 84%",
            once: true,
          },
        });
      });

      mm.add(
        {
          isDesktop: "(min-width: 900px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          const section = sectionRef.current;
          const track = trackRef.current;
          const viewport = viewportRef.current;
          const progressEl = progressRef.current;

          if (!section || !track || !viewport) return;
          if (!isDesktop || reduceMotion) {
            gsap.set(track, { clearProps: "x" });
            return;
          }

          const getNavHeight = () => {
            const header = document.querySelector(".site-header");
            return header ? Math.round(header.getBoundingClientRect().height) : 76;
          };

          const getScrollDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

          gsap.to(track, {
            x: () => -getScrollDistance(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: () => `top ${getNavHeight()}px`,
              end: "bottom bottom",
              scrub: 0.85,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                if (progressEl) {
                  progressEl.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
                }
                const nextIndex = Math.min(
                  workflowSteps.length - 1,
                  Math.round(self.progress * (workflowSteps.length - 1))
                );
                setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
              },
            },
          });
        }
      );
    },
    { scope: sectionRef }
  );

  const jumpToStage = (index: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const isDesktop = window.matchMedia("(min-width: 900px)").matches;
    if (!isDesktop) {
      const card = trackRef.current?.children.item(index) as HTMLElement | null;
      card?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setActiveIndex(index);
      return;
    }

    const header = document.querySelector(".site-header");
    const navH = header ? header.getBoundingClientRect().height : 76;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY - navH;
    const maxScroll = Math.max(1, section.offsetHeight - (window.innerHeight - navH));
    const ratio = workflowSteps.length > 1 ? index / (workflowSteps.length - 1) : 0;
    window.scrollTo({
      top: Math.max(0, sectionTop + maxScroll * ratio),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="workflow"
      ref={sectionRef}
      className="hscroll-section"
      aria-labelledby="workflow-heading"
    >
      <div className="hscroll-pin">
        <div className="wrap hscroll-top hscroll-pop">
          <div>
            <h2 id="workflow-heading" className="section-title">
              From merged PR to <span className="text-green">verified rank</span>
            </h2>
            <p className="section-sub">
              Scroll to move through the four stages of every OpenScore submission.
            </p>
          </div>

          <div className="hscroll-controls">
            <div className="hscroll-dots" role="tablist" aria-label="Workflow stages">
              {workflowSteps.map(({ step, tag }, index) => (
                <button
                  key={step}
                  type="button"
                  role="tab"
                  aria-selected={index === activeIndex}
                  className="hscroll-dot-btn tabular-nums"
                  onClick={() => jumpToStage(index)}
                  title={`${step} · ${tag}`}
                >
                  {step}
                </button>
              ))}
            </div>
            <span className="hscroll-counter tabular-nums">
              {workflowSteps[activeIndex]?.step} / 0{workflowSteps.length}
            </span>
          </div>
        </div>

        <div ref={viewportRef} className="hscroll-viewport hscroll-pop">
          <div ref={trackRef} className="hscroll-track">
            {workflowSteps.map(({ step, tag, title, description, previewLabel, previewValue }, index) => (
              <article
                key={step}
                className="hscroll-card"
                data-active={index === activeIndex}
              >
                <div className="hscroll-card-top">
                  <span className="rank-badge" data-leader={index === activeIndex}>
                    {step}
                  </span>
                  <span className="hscroll-card-tag">{tag}</span>
                </div>

                <div className="hscroll-card-body">
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>

                <div className="hscroll-card-spec">
                  <span className="hscroll-spec-label">{previewLabel}</span>
                  <code className="hscroll-spec-value">{previewValue}</code>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="wrap hscroll-footer hscroll-pop">
          <div className="hscroll-rail" aria-hidden="true">
            <span ref={progressRef} className="hscroll-rail-fill" />
          </div>
          <Link className="text-link" href="/how-it-works">
            <PullRequestIcon />
            <span>Open scoring breakdown &amp; simulator</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
