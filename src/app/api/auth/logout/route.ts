import type { NextRequest } from "next/server";
import { appOrigin, authCookie, authRedirect } from "@/lib/auth/config";
import { deleteSession } from "@/lib/auth/session";

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== appOrigin()) return new Response(null, { status: 403 });
  const sessionCookie = authCookie("session");
  try {
    await deleteSession(request.cookies.get(sessionCookie.name)?.value);
  } catch {
    console.error("OpenScore could not revoke the session.");
    return authRedirect("/sign-in?error=logout");
  }

  const response = authRedirect("/sign-in");
  response.cookies.set({ ...sessionCookie, value: "", maxAge: 0 });
  response.cookies.set({ ...authCookie("oauth"), value: "", maxAge: 0 });
  return response;
}
