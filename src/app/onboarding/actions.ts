"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { appOrigin } from "@/lib/auth/config";
import { readOnboarding } from "@/lib/auth/onboarding";
import { getSession, saveOnboarding } from "@/lib/auth/session";

export async function finishOnboarding(form: FormData) {
  if ((await headers()).get("origin") !== appOrigin()) throw new Error("Invalid request origin.");
  const session = await getSession();
  if (!session) redirect("/sign-in");
  if (session.onboarded) redirect("/profile");

  const answers = readOnboarding(form);
  if (!answers) redirect("/onboarding?error=invalid");
  try {
    await saveOnboarding(session, answers);
  } catch {
    console.error("OpenScore could not save onboarding.");
    redirect("/onboarding?error=save");
  }
  redirect("/profile");
}
