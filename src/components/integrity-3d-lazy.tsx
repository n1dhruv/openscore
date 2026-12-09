"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CheckShieldIcon } from "@/components/icons";
import { integrityLayers } from "@/lib/scoring-spec";

const DynamicIntegrity3DStack = dynamic(
  () => import("@/components/integrity-3d-stack").then((mod) => mod.Integrity3DStack),
  {
    ssr: false,
    loading: () => <Integrity3DFallback />,
  }
);

/** Static isometric preview displayed while the interactive 3D stack chunk is deferred. */
function Integrity3DFallback() {
  const defaultLayer = integrityLayers[1];

  return (
    <div className="iso-stack-shell" aria-hidden="true">
      <div className="iso-stage">
        <div className="iso-plane-group" style={{ transform: "rotateX(52deg) rotateZ(-32deg)" }}>
          {integrityLayers.map((layer, index) => {
            const isSelected = index === 1;
            const zPos = (index - 1) * 46 + (isSelected ? 16 : (index - 1) * 10);
            return (
              <div
                key={layer.id}
                className="iso-plate"
                data-active={isSelected}
                style={{ transform: `translateZ(${zPos}px) scale(${isSelected ? 1.03 : 0.98})` }}
              >
                <span className="iso-plate-top">
                  <span className="iso-plate-step">{layer.step}</span>
                  <span className="iso-plate-title">{layer.name}</span>
                </span>
                <span className="iso-plate-grid">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="iso-inspector">
        <div className="iso-inspector-head">
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0 }} />
            <span style={{ fontWeight: 620, color: "var(--ink)" }}>{defaultLayer.name}</span>
          </div>
        </div>
        <p className="iso-inspector-summary">{defaultLayer.summary}</p>
        <ul className="iso-metric-pills">
          {defaultLayer.metrics.map((metric) => (
            <li key={metric} className="iso-metric-pill">
              {metric}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Viewport- and idle-deferred wrapper that lazy-loads the 3D isometric stack chunk after hero paint. */
export function Integrity3DLazy() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    let mounted = false;
    const mount = () => {
      if (mounted) return;
      mounted = true;
      setShouldMount(true);
    };

    let observer: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            mount();
            observer?.disconnect();
          }
        },
        { rootMargin: "420px 0px" }
      );
      observer.observe(node);
    }

    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let timerId: number | undefined;
    if (idleWindow.requestIdleCallback) {
      idleId = idleWindow.requestIdleCallback(mount, { timeout: 900 });
    } else {
      timerId = window.setTimeout(mount, 450);
    }

    return () => {
      observer?.disconnect();
      if (idleId !== undefined && idleWindow.cancelIdleCallback) {
        idleWindow.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  return (
    <div ref={hostRef}>
      {shouldMount ? <DynamicIntegrity3DStack /> : <Integrity3DFallback />}
    </div>
  );
}
