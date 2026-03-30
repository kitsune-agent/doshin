import { describe, it, expect } from "vitest";
import { OpenClawAnalyzer } from "../../src/analyzers/openclaw.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/openclaw");

describe("OpenClawAnalyzer", () => {
  const analyzer = new OpenClawAnalyzer();

  describe("insecure config", () => {
    it("detects all permissions granted", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-001");
    });

    it("detects auto-approve", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects default allow tool policy", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const hasPerm = findings.some(
        (f) =>
          f.rule.id === "DOSHIN-PERM-001" &&
          f.message.includes("tool policy"),
      );
      expect(hasPerm).toBe(true);
    });

    it("detects disabled sandbox", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-SAND-001");
    });

    it("detects security bypass", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects unrestricted hooks", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-NET-003");
    });

    it("detects token in config", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-config.json"),
        "openclaw",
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
        "openclaw",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
