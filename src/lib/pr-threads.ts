"use client";

import { useSyncExternalStore } from "react";
import type { FetchedPrPayload } from "./pr-types";

export type PrChatEvaluationRecord = {
  evaluatedAt: string;
  state: FetchedPrPayload["pr"]["state"];
  commitsCount: number;
  changedFilesCount: number;
  commentsCount: number;
  reviewsCount: number;
  linkedIssuesCount: number;
  payload?: FetchedPrPayload;
};

export type PrChatThread = {
  id: string;
  canonicalUrl: string;
  owner: string;
  repo: string;
  number: number;
  title: string;
  createdAt: string;
  updatedAt: string;
  payload: FetchedPrPayload;
  history: PrChatEvaluationRecord[];
};

const STORAGE_KEY = "openscore:pr-chats:v1";
const CHANGE_EVENT = "openscore:pr-chats-changed";
const EMPTY_THREADS: PrChatThread[] = [];

let cachedRaw: string | null = null;
let cachedThreads: PrChatThread[] = EMPTY_THREADS;

function makeEvaluationRecord(payload: FetchedPrPayload): PrChatEvaluationRecord {
  return {
    evaluatedAt: payload.fetchedAt,
    state: payload.pr.state,
    commitsCount: payload.pr.commitsCount,
    changedFilesCount: payload.pr.changedFilesCount,
    commentsCount: payload.comments.length,
    reviewsCount: payload.reviews.length,
    linkedIssuesCount: payload.linkedIssues.length,
  };
}

export function createPrChatThread(payload: FetchedPrPayload, id: string = crypto.randomUUID()): PrChatThread {
  const now = payload.fetchedAt;
  return {
    id,
    canonicalUrl: payload.canonicalUrl,
    owner: payload.repository.owner,
    repo: payload.repository.repo,
    number: payload.pr.number,
    title: payload.pr.title,
    createdAt: now,
    updatedAt: now,
    payload,
    history: [makeEvaluationRecord(payload)],
  };
}

export function applyPrReevaluation(existing: PrChatThread, payload: FetchedPrPayload): PrChatThread {
  return {
    ...existing,
    canonicalUrl: payload.canonicalUrl,
    owner: payload.repository.owner,
    repo: payload.repository.repo,
    number: payload.pr.number,
    title: payload.pr.title,
    updatedAt: payload.fetchedAt,
    payload,
    history: [
      makeEvaluationRecord(payload),
      { ...makeEvaluationRecord(existing.payload), payload: existing.payload },
      ...existing.history.slice(1),
    ],
  };
}

function writeThreads(threads: PrChatThread[]) {
  if (typeof window === "undefined") return false;
  const serialized = JSON.stringify(threads);
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    return false;
  }
  cachedRaw = serialized;
  cachedThreads = threads;
  window.dispatchEvent(new Event(CHANGE_EVENT));
  return true;
}

export function readPrThreadsSnapshot(): PrChatThread[] {
  if (typeof window === "undefined") return EMPTY_THREADS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedThreads;
    if (!raw) {
      cachedRaw = raw;
      cachedThreads = EMPTY_THREADS;
      return cachedThreads;
    }
    const parsed = JSON.parse(raw);
    cachedRaw = raw;
    cachedThreads = Array.isArray(parsed) ? (parsed as PrChatThread[]) : EMPTY_THREADS;
    return cachedThreads;
  } catch {
    return EMPTY_THREADS;
  }
}

function getServerSnapshot(): PrChatThread[] {
  return EMPTY_THREADS;
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function usePrThreads(): PrChatThread[] {
  return useSyncExternalStore(subscribe, readPrThreadsSnapshot, getServerSnapshot);
}

export function saveNewPrThread(payload: FetchedPrPayload): PrChatThread | null {
  const thread = createPrChatThread(payload);
  const current = readPrThreadsSnapshot();
  return writeThreads([thread, ...current]) ? thread : null;
}

export function updatePrThreadEvaluation(id: string, payload: FetchedPrPayload): PrChatThread | null {
  const current = readPrThreadsSnapshot();
  const existing = current.find((item) => item.id === id);
  if (!existing) return null;
  const updated = applyPrReevaluation(existing, payload);
  const next = [updated, ...current.filter((item) => item.id !== id)];
  return writeThreads(next) ? updated : null;
}

export function deletePrThread(id: string) {
  const current = readPrThreadsSnapshot();
  const next = current.filter((item) => item.id !== id);
  return writeThreads(next);
}
