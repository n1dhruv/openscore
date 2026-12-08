"use client";

import { useRouter } from "next/navigation";
import { getDemoSession, initialDemoSession, saveDemoSession } from "@/lib/demo-session";

export function DemoSignIn() {
  const router = useRouter();
  return (
    <button className="button button-primary" type="button" onClick={() => {
      saveDemoSession({ ...(getDemoSession() ?? initialDemoSession), signedIn: true });
      router.push("/dashboard");
    }}>
      Continue as demo contributor
    </button>
  );
}
