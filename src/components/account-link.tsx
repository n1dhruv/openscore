"use client";

import Link from "next/link";
import { useDemoSession } from "@/lib/demo-session";

export function AccountLink() {
  const session = useDemoSession();
  return session?.signedIn
    ? <Link className="button button-outline nav-action" href="/dashboard">My workspace</Link>
    : <Link className="button button-outline nav-action" href="/sign-in">Sign in with GitHub</Link>;
}
