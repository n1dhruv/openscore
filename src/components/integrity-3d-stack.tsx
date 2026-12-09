"use client";

import { useState } from "react";
import { CheckShieldIcon } from "@/components/icons";
import { integrityLayers } from "@/lib/scoring-spec";

/** Interactive 3D isometric layered verification stack illustrating OpenScore's three server gates. */
export function Integrity3DStack() {
  const [activeIndex, setActiveIndex] = useState(1);
  const activeLayer = integrityLayers[activeIndex];

  return (
    <div className="iso-stack-shell">
      <div className="iso-stage" aria-label="Interactive 3D verification architecture layers">
        <div
          className="iso-plane-group"
          style={{
            transform: `rotateX(52deg) rotateZ(${-32 + (activeIndex - 1) * 5}deg)`,
          }}
        >
          {integrityLayers.map((layer, index) => {
            const isSelected = index === activeIndex;
            const spreadOffset = (index - activeIndex) * 10;
            const zPos = (index - 1) * 46 + (isSelected ? 16 : spreadOffset);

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
            {integrityLayers.map((layer, index) => (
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
