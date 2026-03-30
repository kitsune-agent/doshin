import type { ScanResult } from "../types.js";
import {
  SEVERITY_COLORS,
  RESET,
  BOLD,
  DIM,
  countBySeverity,
} from "../utils/severity.js";

export function formatText(result: ScanResult): string {
  const lines: string[] = [];

  lines.push("");
  lines.push(
    `${BOLD}doshin${RESET} ${DIM}— Agent Configuration Security Scanner${RESET}`,
  );
  lines.push("");
  lines.push(`${DIM}Scanning:${RESET} ${result.directory}`);

  if (result.agentsFound.length === 0) {
    lines.push(
      `${DIM}No agent configurations found.${RESET}`,
    );
    lines.push("");
    return lines.join("\n");
  }

  lines.push(
    `${DIM}Agents found:${RESET} ${result.agentsFound.join(", ")}`,
  );
  lines.push("");

  if (result.findings.length === 0) {
    lines.push(
      `  ${BOLD}\x1b[32m✓ No security findings.${RESET}`,
    );
    lines.push("");
    return lines.join("\n");
  }

  for (const f of result.findings) {
    const color = SEVERITY_COLORS[f.rule.severity];
    const sev = f.rule.severity.toUpperCase().padEnd(8);

    lines.push(
      `  ${color}${BOLD}${sev}${RESET}  ${BOLD}${f.rule.id}${RESET}  ${f.rule.title}`,
    );
    lines.push(`  ${DIM}→${RESET} ${f.message}`);
    lines.push(`  ${DIM}→ Fix:${RESET} ${f.fixSuggestion}`);

    if (f.rule.cwe) {
      lines.push(`  ${DIM}→ ${f.rule.cwe}${RESET}`);
    }

    if (f.evidence) {
      lines.push(`  ${DIM}→ Evidence: ${f.evidence}${RESET}`);
    }

    lines.push("");
  }

  // Summary
  const counts = countBySeverity(result.findings);
  const summary = [
    counts.critical > 0
      ? `${SEVERITY_COLORS.critical}${counts.critical} critical${RESET}`
      : null,
    counts.high > 0
      ? `${SEVERITY_COLORS.high}${counts.high} high${RESET}`
      : null,
    counts.medium > 0
      ? `${SEVERITY_COLORS.medium}${counts.medium} medium${RESET}`
      : null,
    counts.low > 0
      ? `${SEVERITY_COLORS.low}${counts.low} low${RESET}`
      : null,
    counts.info > 0
      ? `${SEVERITY_COLORS.info}${counts.info} info${RESET}`
      : null,
  ]
    .filter(Boolean)
    .join(", ");

  lines.push(
    `${DIM}Summary:${RESET} ${summary} ${DIM}|${RESET} ${result.agentsFound.length} agents scanned ${DIM}|${RESET} ${result.findings.length} findings ${DIM}|${RESET} ${result.duration}ms`,
  );
  lines.push("");

  return lines.join("\n");
}
