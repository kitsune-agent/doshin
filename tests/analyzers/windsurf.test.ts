import { describe, it, expect } from "vitest";
import { WindsurfAnalyzer } from "../../src/analyzers/windsurf.js";
import { parseConfigFile } from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures/windsurf");

describe("WindsurfAnalyzer", () => {
  const analyzer = new WindsurfAnalyzer();

  describe("insecure cascade config", () => {
    it("detects autoExecute", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-cascade.json"),
        "windsurf",
      )!;
      // Set filePath to look like cascade.json
      config.filePath = config.filePath;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-EXEC-003");
    });

    it("detects skipReview", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "insecure-cascade.json"),
        "windsurf",
      )!;
      const findings = analyzer.analyze([config]);
      const ids = findings.map((f) => f.rule.id);
      expect(ids).toContain("DOSHIN-AUD-003");
    });
  });

  describe("secure cascade config", () => {
    it("produces no findings", () => {
      const config = parseConfigFile(
        resolve(FIXTURES, "secure-cascade.json"),
        "windsurf",
      )!;
      const findings = analyzer.analyze([config]);
      expect(findings).toHaveLength(0);
    });
  });
});
