import { describe, it, expect } from "vitest";
import { ContinueAnalyzer } from "../../src/analyzers/continue.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/continue");

describe("ContinueAnalyzer", () => {
  const analyzer = new ContinueAnalyzer();

  describe("insecure config", () => {
    it("detects unrestricted tool access", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "continue",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-001");
    });

    it("detects autoRun slash commands", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "continue",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects unrestricted terminal", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "continue",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-001");
    });

    it("detects API key", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "continue",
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
        "continue",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
