"use client";

import dynamic from "next/dynamic";

const DynamicHorizontalWorkflow = dynamic(
  () => import("@/components/horizontal-workflow").then((mod) => mod.HorizontalWorkflow)
);

/** Client boundary that splits GSAP ScrollTrigger horizontal workflow into an async chunk. */
export function HorizontalWorkflowLazy() {
  return <DynamicHorizontalWorkflow />;
}
