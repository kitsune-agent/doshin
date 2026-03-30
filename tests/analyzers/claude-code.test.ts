import { describe, it, expect } from "vitest";
import { ClaudeCodeAnalyzer } from "../../src/analyzers/claude-code.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/claude-code");

describe("ClaudeCodeAnalyzer", () => {
  const analyzer = new ClaudeCodeAnalyzer();

  describe("insecure settings", () => {
    it("detects dangerouslySkipPermissions", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects wildcard allowedTools", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-001");
    });

    it("detects auto-edit without diff", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-AUD-003");
    });

    it("detects API key in config", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-CRED-001");
    });

    it("detects package install auto-approval", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-004");
    });
  });

  describe("insecure CLAUDE.md", () => {
    it("detects auto-approve directives", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-claude.md"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects permission bypass references", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-claude.md"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });
  });

  describe("secure settings", () => {
    it("produces no findings for secure config", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-settings.json"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });

  describe("secure CLAUDE.md", () => {
    it("produces no findings for secure CLAUDE.md", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-claude.md"),
        "claude-code",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
