import { describe, it, expect } from "vitest";
import { AiderAnalyzer } from "../../src/analyzers/aider.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/aider");

describe("AiderAnalyzer", () => {
  const analyzer = new AiderAnalyzer();

  describe("insecure config", () => {
    it("detects yes-always", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.yml"),
        "aider",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects run-shell-commands", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.yml"),
        "aider",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects no-diff", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.yml"),
        "aider",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-AUD-003");
    });
  });

  describe("secure config", () => {
    it("produces no findings", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-config.yml"),
        "aider",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
