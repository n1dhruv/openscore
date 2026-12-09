import "server-only";
import { NextResponse } from "next/server";
import { encryptionKey } from "./crypto";

export function appOrigin() {
  const url = new URL(process.env.APP_ORIGIN ?? "http://localhost:3000");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.href !== url.origin + "/" || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
    throw new Error("APP_ORIGIN must be an HTTPS origin or a local HTTP origin.");
  }
  return url.origin;
}

export function githubOAuthConfig() {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret || !process.env.DATABASE_URL || !process.env.APP_ORIGIN) {
    throw new Error("GitHub sign-in requires app, OAuth, and database configuration.");
  }
  encryptionKey();
  return { clientId, clientSecret, redirectUri: new URL("/api/auth/github/callback", appOrigin()).href };
}

export function authConfigured() {
  try {
    githubOAuthConfig();
    return true;
  } catch {
    return false;
  }
}

export function authCookie(name: "session" | "oauth") {
  const secure = appOrigin().startsWith("https:");
  return {
    name: `${secure ? "__Host-" : ""}openscore-${name}`,
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
  };
}

export function authRedirect(destination: string | URL) {
  return NextResponse.redirect(new URL(destination, appOrigin()), {
    status: 303,
    headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
