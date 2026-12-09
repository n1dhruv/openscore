"use client";

import type { ReactNode } from "react";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof document !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}
type ScrollRevealGroupProps = {
  children: ReactNode;
  className?: string;
  start?: string;
  stagger?: number;
};

/** Scoped GSAP ScrollTrigger wrapper that smoothly pops in `.pop-item` children on scroll. */
export function ScrollRevealGroup({
  children,
  className = "",
  start = "top 82%",
  stagger = 0.09,
}: ScrollRevealGroupProps) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>(".pop-item", scopeRef.current);
        if (items.length === 0) return;

        gsap.from(items, {
          y: 34,
          scale: 0.965,
          opacity: 0,
          duration: 0.72,
          stagger,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: scopeRef.current,
            start,
            once: true,
          },
        });
      });
    },
    { scope: scopeRef }
  );

  return (
    <div ref={scopeRef} className={className}>
      {children}
    </div>
  );
}
