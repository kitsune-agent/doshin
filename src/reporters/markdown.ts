import type { ScanResult, Severity } from "../types.js";
import { countBySeverity } from "../utils/severity.js";

export function formatMarkdown(result: ScanResult): string {
  const lines: string[] = [];

  lines.push("# doshin Security Scan Report");
  lines.push("");
  lines.push(`**Directory:** \`${result.directory}\``);
  lines.push(`**Date:** ${result.timestamp}`);
  lines.push(
    `**Agents found:** ${result.agentsFound.length > 0 ? result.agentsFound.join(", ") : "None"}`,
  );
  lines.push(`**Duration:** ${result.duration}ms`);
  lines.push("");

  if (result.findings.length === 0) {
    lines.push("> No security findings. Configuration looks good.");
    lines.push("");
    return lines.join("\n");
  }

  // Summary table
  const counts = countBySeverity(result.findings);
  lines.push("## Summary");
  lines.push("");
  lines.push("| Severity | Count |");
  lines.push("|----------|-------|");

  const severities: Severity[] = ["critical", "high", "medium", "low", "info"];
  for (const sev of severities) {
    if (counts[sev] > 0) {
      const icon = severityIcon(sev);
      lines.push(`| ${icon} ${sev} | ${counts[sev]} |`);
    }
  }

  lines.push("");
  lines.push(`**Total findings:** ${result.findings.length}`);
  lines.push("");

  // Findings
  lines.push("## Findings");
  lines.push("");

  for (const f of result.findings) {
    const icon = severityIcon(f.rule.severity);
    lines.push(
      `### ${icon} ${f.rule.id}: ${f.rule.title}`,
    );
    lines.push("");
    lines.push(`**Severity:** ${f.rule.severity} | **Agent:** ${f.agent}`);
    if (f.filePath) {
      lines.push(`**File:** \`${f.filePath}\``);
    }
    lines.push("");
    lines.push(f.message);
    lines.push("");

    if (f.evidence) {
      lines.push("**Evidence:**");
      lines.push("```");
      lines.push(f.evidence);
      lines.push("```");
      lines.push("");
    }

    lines.push(`**Fix:** ${f.fixSuggestion}`);
    lines.push("");

    if (f.rule.cwe) {
      lines.push(`**CWE:** ${f.rule.cwe}`);
      lines.push("");
    }

    lines.push("---");
    lines.push("");
  }

  return lines.join("\n");
}

function severityIcon(severity: Severity): string {
  switch (severity) {
    case "critical":
      return "🔴";
    case "high":
      return "🟠";
    case "medium":
      return "🟡";
    case "low":
      return "🔵";
    case "info":
      return "⚪";
  }
}
