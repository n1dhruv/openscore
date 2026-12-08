import type { Metadata } from "next";
import { SubmissionForm } from "./submission-form";

export const metadata: Metadata = { title: "Submit a PR" };

export default function SubmitPage() {
  return (
    <div className="page wrap">
      <header className="page-heading">
        <h1>Submit a PR</h1>
        <p>
          Paste the GitHub URL for a pull request you authored and someone else merged into a qualifying public open-source project.
        </p>
      </header>
      <SubmissionForm />
    </div>
  );
}
