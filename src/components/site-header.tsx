"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, MenuIcon, MergeForkIcon, PullRequestIcon } from "@/components/icons";

const navItems = [
  { href: "#how-it-works", label: "Workflow" },
  { href: "#scoring", label: "Scoring" },
  { href: "#integrity", label: "Integrity" },
] as const;

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  function closeDrawer() {
    setDrawerOpen(false);
    toggleRef.current?.focus();
  }

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link className="site-brand" href="/#top">
          <span className="site-brand-mark" aria-hidden="true">
            <MergeForkIcon />
          </span>
          <span>
            <span className="text-white">Merge</span>
            <span className="text-green">League</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Main navigation">
          {navItems.map(({ href, label }) => (
            <a key={href} href={href} className="nav-link">
              {label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a href="#simulator" className="btn btn-primary header-desktop-cta">
            <PullRequestIcon />
            <span>Score simulator</span>
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="mobile-menu-toggle"
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls={drawerId}
            onClick={() => setDrawerOpen(true)}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDrawer();
          }}
        >
          <div id={drawerId} className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Site navigation">
            <div className="mobile-drawer-top">
              <span className="site-brand">
                <span className="site-brand-mark" aria-hidden="true">
                  <MergeForkIcon />
                </span>
                <span>
                  <span className="text-white">Merge</span>
                  <span className="text-green">League</span>
                </span>
              </span>
              <button
                ref={closeRef}
                type="button"
                className="mobile-menu-toggle"
                aria-label="Close navigation menu"
                onClick={closeDrawer}
              >
                <CloseIcon />
              </button>
            </div>

            <div className="mobile-drawer-links">
              {navItems.map(({ href, label }) => (
                <a
                  key={href}
                  href={href}
                  className="mobile-drawer-link"
                  onClick={() => setDrawerOpen(false)}
                >
                  {label}
                </a>
              ))}
            </div>

            <div style={{ marginTop: "auto", display: "grid" }}>
              <a
                href="#simulator"
                className="btn btn-primary btn-lg"
                onClick={() => setDrawerOpen(false)}
              >
                <PullRequestIcon />
                <span>Score simulator</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
