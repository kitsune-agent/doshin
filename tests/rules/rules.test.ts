import { describe, it, expect } from "vitest";
import { ALL_RULES, RULES_BY_ID, getRulesForAgent } from "../../src/rules/index.js";

describe("Rules", () => {
  it("has 29 total rules", () => {
    expect(ALL_RULES.length).toBe(29);
  });

  it("all rules have unique IDs", () => {
    const ids = ALL_RULES.map((r) => r.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it("all rules follow DOSHIN-{CATEGORY}-{NUMBER} format", () => {
    for (const rule of ALL_RULES) {
      expect(rule.id).toMatch(/^DOSHIN-[A-Z]+-\d{3}$/);
    }
  });

  it("all rules have required fields", () => {
    for (const rule of ALL_RULES) {
      expect(rule.title).toBeTruthy();
      expect(rule.description).toBeTruthy();
      expect(rule.severity).toBeTruthy();
      expect(rule.category).toBeTruthy();
      expect(rule.applicableAgents.length).toBeGreaterThan(0);
    }
  });

  it("can look up rules by ID", () => {
    const rule = RULES_BY_ID.get("DOSHIN-EXEC-001");
    expect(rule).toBeDefined();
    expect(rule!.title).toBe("Unrestricted shell command execution");
  });

  it("can filter rules by agent", () => {
    const claudeRules = getRulesForAgent("claude-code");
    expect(claudeRules.length).toBeGreaterThan(0);

    // All returned rules should include claude-code
    for (const rule of claudeRules) {
      expect(rule.applicableAgents).toContain("claude-code");
    }
  });

  it("has rules in all expected categories", () => {
    const categories = new Set(ALL_RULES.map((r) => r.category));
    expect(categories).toContain("FILESYSTEM");
    expect(categories).toContain("EXECUTION");
    expect(categories).toContain("CREDENTIALS");
    expect(categories).toContain("PERMISSIONS");
    expect(categories).toContain("SANDBOX");
    expect(categories).toContain("NETWORK");
    expect(categories).toContain("TIMEOUT");
    expect(categories).toContain("AUDIT");
  });
});
