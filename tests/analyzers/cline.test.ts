import { describe, it, expect } from "vitest";
import { ClineAnalyzer } from "../../src/analyzers/cline.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/cline");

describe("ClineAnalyzer", () => {
  const analyzer = new ClineAnalyzer();

  describe("insecure settings", () => {
    it("detects alwaysAllowExecute", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects alwaysAllowWrite", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects autoApprove", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      const hasAutoApprove = findings.some(
        (f) => f.rule.id === "DOSHIN-PERM-002" && f.message.includes("Auto-approve"),
      );
      expect(hasAutoApprove).toBe(true);
    });

    it("detects alwaysAllowInstall", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-004");
    });

    it("detects unrestricted execution with no allowlist", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-001");
    });
  });

  describe("secure settings", () => {
    it("produces no findings", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-settings.json"),
        "cline",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
