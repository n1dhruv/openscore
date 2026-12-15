import type { Metadata } from "next";
import { Suspense } from "react";
import { PrThreadView } from "./pr-thread-view";

export const metadata: Metadata = {
  title: "Pull request inspection",
  robots: { index: false, follow: false },
};

export default function PrThreadPage() {
  return (
    <Suspense fallback={<div style={{ padding: "var(--space-xl)", color: "var(--color-muted)" }}>Loading PR inspection…</div>}>
      <PrThreadView />
    </Suspense>
  );
}
