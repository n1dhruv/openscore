"use client";

import { useState } from "react";
import { CheckShieldIcon } from "@/components/icons";

const verificationLayers = [
  {
    id: "identity",
    step: "01",
    name: "Identity & merger gate",
    summary: "Author verified via stable GitHub ID; merger must be a different person.",
    metrics: ["Author = Signed-in user", "Merger ≠ Author", "Public OSS repo"],
  },
  {
    id: "evidence",
    step: "02",
    name: "Server-side evidence",
    summary: "GitHub API payload parsed into capped repository, scope, issue, test, and review signals.",
    metrics: ["Deduplicated worldwide", "Any merge date valid", "Graceful API retry"],
  },
  {
    id: "audit",
    step: "03",
    name: "Versioned audit record",
    summary: "Every credited submission stores the engine version, verified inputs, and breakdown.",
    metrics: ["Reproducible 0–10.0 pts", "Breakdown stays public", "Rejected stays private"],
  },
] as const;

/** Interactive 3D isometric layered verification stack illustrating OpenScore's three server gates. */
export function Integrity3DStack() {
  const [activeIndex, setActiveIndex] = useState(1);
  const activeLayer = verificationLayers[activeIndex];

  return (
    <div className="iso-stack-shell">
      <div className="iso-stage" aria-label="Interactive 3D verification architecture layers">
        <div
          className="iso-plane-group"
          style={{
            transform: `rotateX(52deg) rotateZ(${-32 + (activeIndex - 1) * 5}deg)`,
          }}
        >
          {verificationLayers.map((layer, index) => {
            const isSelected = index === activeIndex;
            const spreadOffset = (index - activeIndex) * 14;
            const baseZ = index * 52;
            const zPos = baseZ + (isSelected ? 22 : spreadOffset);

            return (
              <button
                key={layer.id}
                type="button"
                className="iso-plate"
                data-active={isSelected}
                aria-pressed={isSelected}
                style={{
                  transform: `translateZ(${zPos}px) scale(${isSelected ? 1.03 : 0.98})`,
                }}
                onClick={() => setActiveIndex(index)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <span className="iso-plate-top">
                  <span className="iso-plate-step">{layer.step}</span>
                  <span className="iso-plate-title">{layer.name}</span>
                </span>
                <span className="iso-plate-grid" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="iso-inspector">
        <div className="iso-inspector-head">
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <CheckShieldIcon style={{ color: "var(--green)", flexShrink: 0 }} />
            <span style={{ fontWeight: 620, color: "var(--ink)" }}>{activeLayer.name}</span>
          </div>
          <div className="iso-layer-tabs" role="tablist" aria-label="Select verification layer">
            {verificationLayers.map((layer, index) => (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                className="iso-tab-btn tabular-nums"
                onClick={() => setActiveIndex(index)}
              >
                {layer.step}
              </button>
            ))}
          </div>
        </div>

        <p className="iso-inspector-summary">{activeLayer.summary}</p>

        <ul className="iso-metric-pills">
          {activeLayer.metrics.map((metric) => (
            <li key={metric} className="iso-metric-pill">
              {metric}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
