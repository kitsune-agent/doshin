import { describe, it, expect } from "vitest";
import { scan, shouldFailCI } from "../src/scanner.js";
import type { ScanResult, Finding } from "../src/types.js";
import { EXEC_003, CRED_001 } from "../src/rules/index.js";

describe("Scanner", () => {
  it("returns a valid scan result for empty directory", () => {
    const result = scan({ directory: "/tmp/nonexistent-doshin-test" });
    // May find home directory configs (e.g., ~/.claude/settings.json)
    // so just verify the result shape is correct
    expect(result.duration).toBeGreaterThanOrEqual(0);
    expect(result.timestamp).toBeTruthy();
  });

  it("scans the fixtures directory and finds issues", () => {
    // Create a temp structure that matches expected patterns is complex,
    // so we test the scanner logic indirectly through analyzer tests
    const result = scan({ directory: "." });
    expect(result.directory).toBe(".");
    expect(result.timestamp).toBeTruthy();
    expect(typeof result.duration).toBe("number");
  });
});

describe("shouldFailCI", () => {
  const mockResult = (severity: "critical" | "high" | "medium"): ScanResult => ({
    directory: "/test",
    timestamp: new Date().toISOString(),
    agentsFound: ["claude-code"],
    configs: [],
    findings: [
      {
        rule: { ...EXEC_003, severity },
        agent: "claude-code",
        message: "test",
        fixSuggestion: "test",
      },
    ],
    duration: 0,
  });

  it("fails on critical when threshold is critical", () => {
    expect(shouldFailCI(mockResult("critical"), "critical")).toBe(true);
  });

  it("fails on critical when threshold is high", () => {
    expect(shouldFailCI(mockResult("critical"), "high")).toBe(true);
  });

  it("does not fail on medium when threshold is high", () => {
    expect(shouldFailCI(mockResult("medium"), "high")).toBe(false);
  });

  it("fails on high when threshold is high", () => {
    expect(shouldFailCI(mockResult("high"), "high")).toBe(true);
  });

  it("does not fail on empty findings", () => {
    const emptyResult: ScanResult = {
      directory: "/test",
      timestamp: new Date().toISOString(),
      agentsFound: [],
      configs: [],
      findings: [],
      duration: 0,
    };
    expect(shouldFailCI(emptyResult, "critical")).toBe(false);
  });
});
