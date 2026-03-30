import { describe, it, expect } from "vitest";
import { CursorAnalyzer } from "../../src/analyzers/cursor.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/cursor");

describe("CursorAnalyzer", () => {
  const analyzer = new CursorAnalyzer();

  describe("insecure settings", () => {
    it("detects yolo mode", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cursor",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects auto-run", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cursor",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-PERM-002");
    });

    it("detects disabled AI review", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cursor",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-AUD-003");
    });

    it("detects API key", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-settings.json"),
        "cursor",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-CRED-001");
    });
  });

  describe("insecure .cursorrules", () => {
    it("detects unrestricted command execution directive", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-cursorrules.txt"),
        "cursor",
      )!;
      // Simulate .cursorrules file path for the analyzer
      const modifiedConfig = { ...config, filePath: "/project/.cursorrules" };
      const findings = analyzer.analyze([modifiedConfig]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-001");
    });
  });

  describe("secure settings", () => {
    it("produces no findings", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-settings.json"),
        "cursor",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
