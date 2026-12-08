"use client";

import { useSyncExternalStore } from "react";
import type { Contributor, CreditedPR } from "@/lib/demo-data";

export type DemoSubmission =
  | { status: "scored"; url: string; pr: CreditedPR }
  | { status: "pending" | "ineligible"; url: string; reason: string };

export type DemoSession = {
  signedIn: boolean;
  name: string;
  bio: string;
  submissions: DemoSubmission[];
};

const storageKey = "mergeleague-demo-v1";
const changeEvent = "mergeleague-demo-change";
let inMemory: string | null = null;

export const demoHandle = "demo-contributor";

export const initialDemoSession: DemoSession = {
  signedIn: true,
  name: "Demo Contributor",
  bio: "",
  submissions: [],
};

function readSnapshot() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return inMemory;
  }
}

function serverSnapshot() {
  return null;
}

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

export function getDemoSession(): DemoSession | null {
  return parseSnapshot(readSnapshot());
}

export function useDemoSession(): DemoSession | null {
  return parseSnapshot(useSyncExternalStore(subscribe, readSnapshot, serverSnapshot));
}

function parseSnapshot(snapshot: string | null): DemoSession | null {
  if (!snapshot) return null;
  try {
    const value: DemoSession = JSON.parse(snapshot);
    return value && typeof value.signedIn === "boolean" && typeof value.name === "string" &&
      typeof value.bio === "string" && Array.isArray(value.submissions) ? value : null;
  } catch {
    return null;
  }
}

export function saveDemoSession(session: DemoSession) {
  const snapshot = JSON.stringify(session);
  try {
    // shortcut: preview data stays on this device, replace with authenticated persistence for launch
    window.localStorage.setItem(storageKey, snapshot);
  } catch {
    inMemory = snapshot;
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function demoContributor(session: DemoSession): Contributor {
  return {
    handle: demoHandle,
    name: session.name,
    bio: session.bio,
    pullRequests: session.submissions.flatMap((submission) => submission.status === "scored" ? [submission.pr] : []),
  };
}
