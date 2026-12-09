export const contributorRoles = [
  { value: "student", label: "Student" },
  { value: "working-professional", label: "Working professional" },
  { value: "educator-researcher", label: "Educator or researcher" },
  { value: "independent-contributor", label: "Independent contributor" },
  { value: "other", label: "Other" },
] as const;

export const skillLevels = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "pro", label: "Pro" },
  { value: "elite", label: "Elite" },
] as const;

export type OnboardingAnswers = {
  role: (typeof contributorRoles)[number]["value"];
  skill: (typeof skillLevels)[number]["value"];
};

export function readOnboarding(form: FormData): OnboardingAnswers | null {
  const [role, ...extraRoles] = form.getAll("role");
  const [skill, ...extraSkills] = form.getAll("skill");
  const matchingRole = contributorRoles.find((option) => option.value === role);
  const matchingSkill = skillLevels.find((option) => option.value === skill);
  if (extraRoles.length || extraSkills.length || !matchingRole || !matchingSkill) {
    return null;
  }
  return { role: matchingRole.value, skill: matchingSkill.value };
}
