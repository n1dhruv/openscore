"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

type Lazy3DRevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

/** Viewport-triggered 3D perspective entrance wrapper that preserves content visibility by default. */
export function Lazy3DReveal({ children, className = "", delayMs = 0 }: Lazy3DRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches || typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-3d ${className}`.trim()}
      data-entered={entered}
      style={delayMs > 0 ? { transitionDelay: `${Math.min(delayMs, 240)}ms` } : undefined}
    >
      {children}
    </div>
  );
}
