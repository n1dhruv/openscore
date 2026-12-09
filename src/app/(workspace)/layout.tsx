import { Suspense } from "react";
import { WorkspaceAccountFallback, WorkspaceAccountSlot } from "./workspace-account";
import { WorkspaceShell } from "./workspace-shell";

export default function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <WorkspaceShell
      accountSlot={
        <Suspense fallback={<WorkspaceAccountFallback />}>
          <WorkspaceAccountSlot />
        </Suspense>
      }
    >
      {children}
    </WorkspaceShell>
  );
}
