import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth-buttons";
import { contributorRoles, skillLevels } from "@/lib/auth/onboarding";
import { getSession } from "@/lib/auth/session";
import { finishOnboarding } from "./actions";

export const metadata: Metadata = { title: "Set up your account", robots: { index: false, follow: false } };

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <section className="band-section account-section" aria-labelledby="onboarding-heading">
      <div className="wrap">
        <div className="surface-card account-card account-card-narrow">
          <h1 className="section-title" id="onboarding-heading">Set up your account</h1>
          <Suspense fallback={<p role="status">Loading setup…</p>}>
            <OnboardingForm searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}

async function OnboardingForm({ searchParams }: Pick<PageProps<"/onboarding">, "searchParams">) {
  const [session, { error }] = await Promise.all([getSession(), searchParams]);
  if (!session) redirect("/sign-in");
  if (session.onboarded) redirect("/profile");

  return (
    <>
      <p className="section-sub">Tell us about your background and experience with open source.</p>
      {error === "invalid" && <p className="account-notice" role="alert">Choose an answer for both questions.</p>}
      {error === "save" && <p className="account-notice" role="alert">We couldn’t save your answers. Please try again.</p>}
      <form className="onboarding-form" action={finishOnboarding}>
        <label>
          Which best describes you?
          <select name="role" defaultValue="" required>
            <option value="" disabled>Choose a background</option>
            {contributorRoles.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          How experienced are you with open source?
          <select name="skill" defaultValue="" required>
            <option value="" disabled>Choose an experience level</option>
            {skillLevels.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn-primary">View my GitHub profile</button>
      </form>
      <SignOutButton />
    </>
  );
}
