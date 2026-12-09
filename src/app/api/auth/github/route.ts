import { appOrigin, authConfigured, authCookie, authRedirect } from "@/lib/auth/config";
import { createOAuthTransaction, oauthMaxAge, randomSecret } from "@/lib/auth/crypto";
import { githubAuthorizationUrl } from "@/lib/auth/github";

export function POST(request: Request) {
  if (!authConfigured()) return new Response("GitHub sign-in is unavailable.", { status: 503 });
  if (request.headers.get("origin") !== appOrigin()) return new Response(null, { status: 403 });

  const state = randomSecret();
  const verifier = randomSecret();
  const response = authRedirect(githubAuthorizationUrl(state, verifier));
  response.cookies.set({
    ...authCookie("oauth"),
    value: createOAuthTransaction(state, verifier),
    maxAge: oauthMaxAge,
  });
  return response;
}
