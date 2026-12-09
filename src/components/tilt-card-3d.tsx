"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";

type TiltCard3DProps = {
  children: ReactNode;
  className?: string;
  intensity?: number;
};

/** GPU-composited 3D perspective tilt card with pointer-tracking emerald specular sheen. */
export function TiltCard3D({ children, className = "", intensity = 8 }: TiltCard3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const disabledRef = useRef(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncCapabilities = () => {
      disabledRef.current = motionQuery.matches || !pointerQuery.matches;
      if (disabledRef.current && surfaceRef.current) {
        surfaceRef.current.style.transform = "";
      }
      if (disabledRef.current && sheenRef.current) {
        sheenRef.current.style.opacity = "0";
      }
    };
    syncCapabilities();
    motionQuery.addEventListener("change", syncCapabilities);
    pointerQuery.addEventListener("change", syncCapabilities);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      motionQuery.removeEventListener("change", syncCapabilities);
      pointerQuery.removeEventListener("change", syncCapabilities);
    };
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabledRef.current) return;
    const root = rootRef.current;
    const surface = surfaceRef.current;
    if (!root || !surface) return;

    const rect = root.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    const rotateY = (nx * intensity).toFixed(2);
    const rotateX = (-ny * intensity).toFixed(2);
    const sheenX = (nx * 110).toFixed(1);
    const sheenY = (ny * 110).toFixed(1);

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      if (surfaceRef.current) {
        surfaceRef.current.style.transform = `perspective(1050px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(6px)`;
      }
      if (sheenRef.current) {
        sheenRef.current.style.opacity = "1";
        sheenRef.current.style.transform = `translate3d(${sheenX}%, ${sheenY}%, 0)`;
      }
    });
  };

  const handlePointerLeave = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      if (surfaceRef.current) {
        surfaceRef.current.style.transform = "perspective(1050px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
      }
      if (sheenRef.current) {
        sheenRef.current.style.opacity = "0";
      }
    });
  };

  return (
    <div
      ref={rootRef}
      className={`tilt-card-root ${className}`.trim()}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={surfaceRef} className="tilt-card-surface">
        <div ref={sheenRef} className="tilt-card-sheen" aria-hidden="true" />
        <div className="tilt-card-body">{children}</div>
      </div>
    </div>
  );
}
