import type { Severity, Finding } from "../types.js";
import { SEVERITY_ORDER } from "../types.js";

export function compareSeverity(a: Severity, b: Severity): number {
  return SEVERITY_ORDER[a] - SEVERITY_ORDER[b];
}

export function isAtLeastSeverity(
  finding: Severity,
  threshold: Severity,
): boolean {
  return SEVERITY_ORDER[finding] <= SEVERITY_ORDER[threshold];
}

export function sortFindings(findings: Finding[]): Finding[] {
  return [...findings].sort((a, b) =>
    compareSeverity(a.rule.severity, b.rule.severity),
  );
}

export function filterBySeverity(
  findings: Finding[],
  severities: Severity[],
): Finding[] {
  return findings.filter((f) => severities.includes(f.rule.severity));
}

export function countBySeverity(
  findings: Finding[],
): Record<Severity, number> {
  const counts: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  };
  for (const f of findings) {
    counts[f.rule.severity]++;
  }
  return counts;
}

export const SEVERITY_COLORS: Record<Severity, string> = {
  critical: "\x1b[91m", // bright red
  high: "\x1b[31m", // red
  medium: "\x1b[33m", // yellow
  low: "\x1b[36m", // cyan
  info: "\x1b[37m", // white
};

export const RESET = "\x1b[0m";
export const BOLD = "\x1b[1m";
export const DIM = "\x1b[2m";
