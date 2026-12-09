"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";

const LazyHero3DStage = dynamic(
  () => import("@/components/hero-3d-stage").then((mod) => mod.Hero3DStage),
  {
    ssr: false,
    loading: () => <Hero3DFallback />,
  }
);

/** CSS 3D fallback cube displayed while the WebGL module streams in or when WebGL is unavailable. */
function Hero3DFallback() {
  return (
    <div className="hero-3d-fallback" aria-hidden="true">
      <div className="hero-3d-orbit hero-3d-orbit-outer" />
      <div className="hero-3d-orbit hero-3d-orbit-inner" />
      <div className="hero-3d-cube">
        <span className="hero-3d-face hero-3d-face-front" />
        <span className="hero-3d-face hero-3d-face-back" />
        <span className="hero-3d-face hero-3d-face-right" />
        <span className="hero-3d-face hero-3d-face-left" />
        <span className="hero-3d-face hero-3d-face-top" />
        <span className="hero-3d-face hero-3d-face-bottom" />
      </div>
    </div>
  );
}

/** Client boundary that lazy-loads the Three.js 3D hero sculpture without blocking initial SSR paint. */
export function Hero3DLazy() {
  const [webglUnsupported, setWebglUnsupported] = useState(false);
  const handleUnsupported = useCallback(() => setWebglUnsupported(true), []);

  return (
    <div className="hero-3d-stage">
      <div className="hero-3d-aura" aria-hidden="true" />
      {webglUnsupported ? (
        <Hero3DFallback />
      ) : (
        <LazyHero3DStage onUnsupported={handleUnsupported} />
      )}
      <span className="hero-3d-hint">Drag to orbit · 3D merge lattice</span>
    </div>
  );
}
