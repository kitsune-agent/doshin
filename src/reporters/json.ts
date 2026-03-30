import type { ScanResult } from "../types.js";
import { countBySeverity } from "../utils/severity.js";

export function formatJson(result: ScanResult): string {
  const counts = countBySeverity(result.findings);

  const output = {
    version: "0.1.0",
    scanner: "doshin",
    timestamp: result.timestamp,
    directory: result.directory,
    duration: result.duration,
    agentsFound: result.agentsFound,
    summary: {
      total: result.findings.length,
      ...counts,
    },
    findings: result.findings.map((f) => ({
      ruleId: f.rule.id,
      title: f.rule.title,
      severity: f.rule.severity,
      category: f.rule.category,
      agent: f.agent,
      message: f.message,
      filePath: f.filePath,
      fixSuggestion: f.fixSuggestion,
      evidence: f.evidence,
      cwe: f.rule.cwe,
    })),
  };

  return JSON.stringify(output, null, 2);
}
