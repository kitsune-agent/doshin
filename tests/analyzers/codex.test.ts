import { describe, it, expect } from "vitest";
import { CodexAnalyzer } from "../../src/analyzers/codex.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/codex");

describe("CodexAnalyzer", () => {
  const analyzer = new CodexAnalyzer();

  describe("insecure config", () => {
    it("detects full auto mode", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects auto-approve", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects disabled sandbox", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-SAND-001");
    });

    it("detects dangerous mounts", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-SAND-002");
    });

    it("detects API key", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-CRED-001");
    });
  });

  describe("secure config", () => {
    it("produces no findings", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-config.json"),
        "codex",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
