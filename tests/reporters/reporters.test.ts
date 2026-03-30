import { describe, it, expect } from "vitest";
import { formatText } from "../../src/reporters/text.js";
import { formatJson } from "../../src/reporters/json.js";
import { formatSarif } from "../../src/reporters/sarif.js";
import { formatMarkdown } from "../../src/reporters/markdown.js";
import type { ScanResult, Finding } from "../../src/types.js";
import { EXEC_003, CRED_001 } from "../../src/rules/index.js";

function makeScanResult(findings: Finding[]): ScanResult {
  return {
    directory: "/test/project",
    timestamp: "2026-03-30T00:00:00.000Z",
    agentsFound: ["claude-code"],
    configs: [],
    findings,
    duration: 42,
  };
}

const sampleFindings: Finding[] = [
  {
    rule: EXEC_003,
    agent: "claude-code",
    message: "dangerouslySkipPermissions is enabled",
    filePath: "/test/.claude/settings.json",
    fixSuggestion: "Remove dangerouslySkipPermissions",
    evidence: "dangerouslySkipPermissions: true",
  },
  {
    rule: CRED_001,
    agent: "claude-code",
    message: "API key found in config",
    filePath: "/test/.claude/settings.json",
    fixSuggestion: "Move to env var",
    evidence: "sk-a...xyz",
  },
];

describe("Text Reporter", () => {
  it("outputs findings with severity labels", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatText(result);
    expect(output).toContain("DOSHIN-EXEC-003");
    expect(output).toContain("DOSHIN-CRED-001");
    expect(output).toContain("CRITICAL");
  });

  it("outputs no-findings message when clean", () => {
    const result = makeScanResult([]);
    const output = formatText(result);
    expect(output).toContain("No security findings");
  });

  it("includes summary line", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatText(result);
    expect(output).toContain("Summary");
    expect(output).toContain("2 findings");
  });
});

describe("JSON Reporter", () => {
  it("outputs valid JSON", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatJson(result);
    const parsed = JSON.parse(output);
    expect(parsed.scanner).toBe("doshin");
    expect(parsed.findings).toHaveLength(2);
  });

  it("includes summary counts", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatJson(result);
    const parsed = JSON.parse(output);
    expect(parsed.summary.total).toBe(2);
    expect(parsed.summary.critical).toBe(2);
  });

  it("includes rule details in findings", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatJson(result);
    const parsed = JSON.parse(output);
    expect(parsed.findings[0].ruleId).toBe("DOSHIN-EXEC-003");
    expect(parsed.findings[0].severity).toBe("critical");
  });
});

describe("SARIF Reporter", () => {
  it("outputs valid SARIF v2.1.0", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatSarif(result);
    const parsed = JSON.parse(output);
    expect(parsed.version).toBe("2.1.0");
    expect(parsed.runs).toHaveLength(1);
  });

  it("includes tool information", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatSarif(result);
    const parsed = JSON.parse(output);
    expect(parsed.runs[0].tool.driver.name).toBe("doshin");
  });

  it("maps severity to SARIF levels", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatSarif(result);
    const parsed = JSON.parse(output);
    // Critical maps to error
    expect(parsed.runs[0].results[0].level).toBe("error");
  });

  it("includes unique rules", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatSarif(result);
    const parsed = JSON.parse(output);
    expect(parsed.runs[0].tool.driver.rules.length).toBe(2);
  });
});

describe("Markdown Reporter", () => {
  it("outputs markdown with header", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatMarkdown(result);
    expect(output).toContain("# doshin Security Scan Report");
  });

  it("includes summary table", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatMarkdown(result);
    expect(output).toContain("## Summary");
    expect(output).toContain("| Severity | Count |");
  });

  it("includes findings with headers", () => {
    const result = makeScanResult(sampleFindings);
    const output = formatMarkdown(result);
    expect(output).toContain("DOSHIN-EXEC-003");
    expect(output).toContain("DOSHIN-CRED-001");
  });

  it("outputs clean message when no findings", () => {
    const result = makeScanResult([]);
    const output = formatMarkdown(result);
    expect(output).toContain("No security findings");
  });
});
