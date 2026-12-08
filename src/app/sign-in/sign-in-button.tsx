"use client";

import { useRouter } from "next/navigation";
import { GitHubIcon } from "@/components/icons";
import { getDemoSession, initialDemoSession, saveDemoSession } from "@/lib/demo-session";

export function DemoSignIn() {
  const router = useRouter();

  return (
    <button
      className="btn btn-primary btn-lg"
      type="button"
      onClick={() => {
        saveDemoSession({ ...(getDemoSession() ?? initialDemoSession), signedIn: true });
        router.push("/dashboard");
      }}
    >
      <GitHubIcon />
      <span>Continue as demo contributor</span>
    </button>
  );
}
