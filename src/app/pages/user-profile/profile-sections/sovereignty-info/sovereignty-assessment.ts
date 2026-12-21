/** The characteristic of the organization that keeps its sovereignty assessment. */
export const ASSESSMENT_CHARACTERISTIC = 'sovereigntyAssessment';

export interface ParsedAssessment {
  score: string;
  seal: string;
  objectives: Record<string, string>;
}

export interface StoredAssessment extends ParsedAssessment {
  /** Whether it shows in the public profile of the organization. */
  public: boolean;
  importedAt: string;
}

/** The objectives of the EU Cloud Sovereignty framework, with the label of each one. */
export const SOVEREIGNTY_OBJECTIVES = [
  { code: 'SOV-1', label: 'PROFILE._sov_strategic' },
  { code: 'SOV-2', label: 'PROFILE._sov_legal' },
  { code: 'SOV-3', label: 'PROFILE._sov_data_ai' },
  { code: 'SOV-4', label: 'PROFILE._sov_operational' },
  { code: 'SOV-5', label: 'PROFILE._sov_supply_chain' },
  { code: 'SOV-6', label: 'PROFILE._sov_technology' },
  { code: 'SOV-7', label: 'PROFILE._sov_security' },
  { code: 'SOV-8', label: 'PROFILE._sov_environmental' },
] as const;

/** Reads the TXT report of the framework's tool; null when it is not one (it needs the score, the seal and the 8 objectives). */
export function parseAssessmentReport(text: string): ParsedAssessment | null {
  const report = text.replace(/[‐-―−]/g, '-');
  const score = report.match(/Sovereignty Score\s*:\s*(\d+(?:[.,]\d+)?)\s*%/i);
  const seal = report.match(/^\s*SEAL\b[^:\n]*:\s*SEAL-(\d)/im);
  if (!score || !seal) return null;
  const objectives: Record<string, string> = {};
  for (const match of report.matchAll(/^\s*SOV-([1-8])\b[^\n]*?:\s*(\d+(?:[.,]\d+)?)\s*%/gim)) {
    objectives['SOV-' + match[1]] ??= match[2] + '%';
  }
  if (SOVEREIGNTY_OBJECTIVES.some(o => !objectives[o.code])) return null;
  return { score: score[1] + '%', seal: 'SEAL-' + seal[1], objectives };
}
