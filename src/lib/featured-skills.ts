/**
 * Skills visible to anonymous users.
 * All other skills require authentication to view full details.
 * Update this list to change which skills are publicly accessible.
 *
 * Selection criteria: one or two skills per medical category from
 * the original physician-curated set (non-ToolUniverse), covering
 * the breadth of the platform.
 */
export const FEATURED_SKILLS: string[] = [
  // Clinical (7)
  "acls-protocol-assistant",
  "drug-interaction-checker",
  "clinical-differential-diagnosis",
  "precision-medicine-therapeutics",
  "surgical-safety-checklist",
  "lab-result-interpreter",
  "emergency-triage-protocols",
  // Biomedical / Research (5)
  "tu-pub-med-search-articles",
  "tu-clinical-trials-search-studies",
  "genomics-variant-interpreter",
  "tu-c-bio-portal-get-mutations",
  "protein-structure-analysis",
  // Pharmacy (4)
  "fda-drug-information",
  "tu-fda-get-drug-interactions-by-drug-name",
  "tu-daily-med-parse-dosing",
  "tu-admetai-predict-toxicity",
  // Specialty Care (3)
  "pediatric-drug-dosing",
  "phq9-depression-screening",
  "nursing-care-plan",
  // Education (1)
  "board-exam-prep",
];

export function isFeaturedSkill(slug: string): boolean {
  return FEATURED_SKILLS.includes(slug);
}
