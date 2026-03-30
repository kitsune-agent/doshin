import type { AgentType, Finding, ScanOptions, ScanResult, Severity } from "./types.js";
import { discoverConfigs } from "./discovery.js";
import { ALL_ANALYZERS } from "./analyzers/index.js";
import { sortFindings, filterBySeverity } from "./utils/severity.js";

export function scan(options: ScanOptions): ScanResult {
  const start = Date.now();

  // Discover configs
  const { configs, agentsFound } = discoverConfigs(
    options.directory,
    options.agents,
  );

  // Run all applicable analyzers
  let findings: Finding[] = [];

  const analyzers = options.agents
    ? ALL_ANALYZERS.filter((a) => options.agents!.includes(a.agent))
    : ALL_ANALYZERS;

  for (const analyzer of analyzers) {
    const analyzerFindings = analyzer.analyze(configs);
    findings.push(...analyzerFindings);
  }

  // Filter by severity if specified
  if (options.severities) {
    findings = filterBySeverity(findings, options.severities);
  }

  // Sort by severity
  findings = sortFindings(findings);

  const duration = Date.now() - start;

  return {
    directory: options.directory,
    timestamp: new Date().toISOString(),
    agentsFound,
    configs,
    findings,
    duration,
  };
}

// Check if scan result should fail CI
export function shouldFailCI(
  result: ScanResult,
  failOn: Severity,
): boolean {
  const severityOrder: Record<Severity, number> = {
    critical: 0,
    high: 1,
    medium: 2,
    low: 3,
    info: 4,
  };

  const threshold = severityOrder[failOn];
  return result.findings.some(
    (f) => severityOrder[f.rule.severity] <= threshold,
  );
}
