import type { Metadata } from "next";
import { WorkspaceComposer } from "./workspace-composer";

export const metadata: Metadata = {
  title: "PR scoring workspace",
  description: "Submit a merged GitHub pull request or inspect the OpenScore breakdown.",
};

export default function WorkspacePage() {
  return <WorkspaceComposer />;
}
