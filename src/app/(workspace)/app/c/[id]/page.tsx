import type { Metadata } from "next";
import { Suspense } from "react";
import { PrThreadView } from "./pr-thread-view";

export const metadata: Metadata = {
  title: "Pull request inspection",
  robots: { index: false, follow: false },
};

export default function PrThreadPage() {
  return (
    <Suspense fallback={<div style={{ padding: "2rem", color: "#8a8a8a" }}>Loading PR chat…</div>}>
      <PrThreadView />
    </Suspense>
  );
}
