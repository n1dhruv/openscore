"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";

export function SiteHeaderMenu({ repositoryUrl }: { repositoryUrl: string }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="mobile-menu-wrap" ref={wrapRef}>
      <button
        type="button"
        className="mobile-menu-btn"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open && (
        <div id={menuId} className="mobile-menu-drawer">
          <div className="wrap mobile-menu-list">
            <Link className="mobile-menu-item" href="/app" onClick={() => setOpen(false)}>
              Workspace
            </Link>
            <Link className="mobile-menu-item" href="/league" prefetch={false} onClick={() => setOpen(false)}>
              League
            </Link>
            <Link className="mobile-menu-item" href="/how-it-works" onClick={() => setOpen(false)}>
              How it works
            </Link>
            <a className="mobile-menu-item" href={repositoryUrl} onClick={() => setOpen(false)}>
              GitHub repository
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
