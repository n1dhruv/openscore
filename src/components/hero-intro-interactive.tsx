"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

const TILE_SIZE = 58;
const HOLD_MS = 340;

type HeroIntroInteractiveProps = {
  children: ReactNode;
};

/** Introduction landing wrapper with an interactive background square grid scoped strictly to `#top`. */
export function HeroIntroInteractive({ children }: HeroIntroInteractiveProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<Map<number, number>>(new Map());
  const rafRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const lastCellRef = useRef({ col: -1, row: -1 });
  const [grid, setGrid] = useState({ cols: 0, rows: 0 });

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const updateGrid = () => {
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cols = Math.ceil(rect.width / TILE_SIZE);
      const rows = Math.ceil(rect.height / TILE_SIZE);
      setGrid((prev) => (prev.cols === cols && prev.rows === rows ? prev : { cols, rows }));
    };

    const raf = requestAnimationFrame(updateGrid);
    const ro = new ResizeObserver(updateGrid);
    ro.observe(section);

    const timers = timersRef.current;
    return () => {
      cancelAnimationFrame(raf);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
    };
  }, []);

  const flipTile = (index: number, holdDuration = HOLD_MS) => {
    const gridEl = gridRef.current;
    if (!gridEl) return;
    const tile = gridEl.children.item(index) as HTMLElement | null;
    if (!tile) return;

    const existing = timersRef.current.get(index);
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }

    tile.dataset.flipped = "true";
    const timer = window.setTimeout(() => {
      delete tile.dataset.flipped;
      timersRef.current.delete(index);
    }, holdDuration);
    timersRef.current.set(index, timer);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    if (grid.cols <= 0 || grid.rows <= 0) return;

    pointerRef.current = { x: event.clientX, y: event.clientY };
    if (rafRef.current) return;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      const gridEl = gridRef.current;
      if (!gridEl) return;
      const rect = gridEl.getBoundingClientRect();
      const relX = pointerRef.current.x - rect.left;
      const relY = pointerRef.current.y - rect.top;
      if (relX < 0 || relY < 0 || relX >= rect.width || relY >= rect.height) {
        lastCellRef.current = { col: -1, row: -1 };
        return;
      }

      const col = Math.min(grid.cols - 1, Math.floor(relX / TILE_SIZE));
      const row = Math.min(grid.rows - 1, Math.floor(relY / TILE_SIZE));
      const { col: prevCol, row: prevRow } = lastCellRef.current;
      if (col === prevCol && row === prevRow) return;

      const steps = Math.max(Math.abs(col - prevCol), Math.abs(row - prevRow));
      if (prevCol >= 0 && prevRow >= 0 && steps > 0 && steps <= 8) {
        for (let step = 1; step <= steps; step += 1) {
          const c = Math.round(prevCol + ((col - prevCol) * step) / steps);
          const r = Math.round(prevRow + ((row - prevRow) * step) / steps);
          flipTile(r * grid.cols + c);
        }
      } else {
        flipTile(row * grid.cols + col);
      }
      lastCellRef.current = { col, row };
    });
  };

  const handlePointerLeave = () => {
    lastCellRef.current = { col: -1, row: -1 };
  };

  const totalTiles = grid.cols * grid.rows;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="hero-section hero-intro"
      aria-labelledby="landing-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="hero-bg-mask" aria-hidden="true">
        <div
          ref={gridRef}
          className="hero-bg-grid"
          style={
            grid.cols > 0
              ? {
                  gridTemplateColumns: `repeat(${grid.cols}, ${TILE_SIZE}px)`,
                  gridTemplateRows: `repeat(${grid.rows}, ${TILE_SIZE}px)`,
                }
              : undefined
          }
        >
          {Array.from({ length: totalTiles }, (_, index) => (
            <span key={index} className="hero-bg-tile" />
          ))}
        </div>
      </div>

      {children}
    </section>
  );
}
