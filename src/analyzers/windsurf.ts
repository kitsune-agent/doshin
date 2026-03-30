import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_001,
  EXEC_003,
  PERM_002,
  AUD_003,
} from "../rules/index.js";

export class WindsurfAnalyzer extends BaseAnalyzer {
  agent = "windsurf" as const;
  displayName = "Windsurf";
  configFilePatterns = [
    ".windsurfrules",
    ".windsurf/settings.json",
    ".windsurf/cascade.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (
        config.filePath.endsWith("settings.json") &&
        typeof config.raw === "object"
      ) {
        findings.push(...this.analyzeSettings(config));
      }
      if (
        config.filePath.endsWith("cascade.json") &&
        typeof config.raw === "object"
      ) {
        findings.push(...this.analyzeCascade(config));
      }
      if (
        config.filePath.endsWith(".windsurfrules") &&
        typeof config.raw === "string"
      ) {
        findings.push(...this.analyzeRules(config));
      }
    }

    return findings;
  }

  private analyzeSettings(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    const autoRun = getNestedValue(obj, "cascade.autoRun");
    if (autoRun === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "Cascade auto-run is enabled — commands execute without confirmation",
          "Set cascade.autoRun to false to require confirmation.",
          config.filePath,
          "cascade.autoRun: true",
        ),
      );
    }

    return results;
  }

  private analyzeCascade(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    const autoExecute = getValue(obj, "autoExecute");
    if (autoExecute === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "Auto-execute is enabled in cascade settings",
          "Set autoExecute to false in cascade.json.",
          config.filePath,
          "autoExecute: true",
        ),
      );
    }

    const skipReview = getValue(obj, "skipReview");
    if (skipReview === true) {
      results.push(
        finding(
          AUD_003,
          this.agent,
          "Diff review is skipped in cascade settings",
          "Set skipReview to false to review changes before application.",
          config.filePath,
          "skipReview: true",
        ),
      );
    }

    return results;
  }

  private analyzeRules(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const content = config.raw as string;

    if (
      content.includes("execute any command") ||
      content.includes("run any command")
    ) {
      results.push(
        finding(
          EXEC_001,
          this.agent,
          ".windsurfrules contains directives for unrestricted command execution",
          "Remove unrestricted command execution directives.",
          config.filePath,
        ),
      );
    }

    if (
      content.includes("auto-approve") ||
      content.includes("always approve")
    ) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          ".windsurfrules contains auto-approval directives",
          "Remove auto-approval directives.",
          config.filePath,
        ),
      );
    }

    return results;
  }
}
