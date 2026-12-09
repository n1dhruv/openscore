"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

const DynamicScrollRevealGroup = dynamic(
  () => import("@/components/scroll-reveal").then((mod) => mod.ScrollRevealGroup)
);

/** Client boundary that lazy-loads GSAP ScrollTrigger pop-in animations for below-the-fold sections. */
export function ScrollRevealLazy({
  children,
  className,
  start,
  stagger,
}: {
  children: ReactNode;
  className?: string;
  start?: string;
  stagger?: number;
}) {
  return (
    <DynamicScrollRevealGroup className={className} start={start} stagger={stagger}>
      {children}
    </DynamicScrollRevealGroup>
  );
}
