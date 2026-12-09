"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const DynamicIntegrity3DStack = dynamic(
  () => import("@/components/integrity-3d-stack").then((mod) => mod.Integrity3DStack),
  {
    ssr: false,
    loading: () => <Integrity3DSkeleton />,
  }
);

function Integrity3DSkeleton() {
  return (
    <div className="iso-stack-shell iso-stack-skeleton" aria-hidden="true">
      <div className="iso-stage">
        <div className="iso-skeleton-block" />
      </div>
      <div className="iso-inspector">
        <div className="iso-skeleton-line" style={{ width: "55%" }} />
        <div className="iso-skeleton-line" style={{ width: "90%" }} />
      </div>
    </div>
  );
}

/** Viewport-triggered lazy wrapper that loads the 3D isometric stack chunk only near scroll visibility. */
export function Integrity3DLazy() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setShouldMount(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: "240px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef}>
      {shouldMount ? <DynamicIntegrity3DStack /> : <Integrity3DSkeleton />}
    </div>
  );
}
