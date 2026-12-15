import type { Metadata } from "next";
import { Suspense } from "react";
import { parseGitHubPrUrl } from "@/lib/pr-url";
import { WorkspaceComposer } from "./workspace-composer";

export const metadata: Metadata = {
  title: "PR scoring workspace",
  description: "Submit a merged GitHub pull request or inspect the OpenScore breakdown.",
};

export default function WorkspacePage({ searchParams }: PageProps<"/app">) {
  return (
    <Suspense>
      <ComposerWithUrl searchParams={searchParams} />
    </Suspense>
  );
}

async function ComposerWithUrl({ searchParams }: Pick<PageProps<"/app">, "searchParams">) {
  const { pr } = await searchParams;
  const initialUrl = typeof pr === "string" ? parseGitHubPrUrl(pr)?.canonicalUrl : undefined;
  return <WorkspaceComposer key={initialUrl} initialUrl={initialUrl} />;
}
