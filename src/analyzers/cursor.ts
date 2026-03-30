import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_001,
  EXEC_003,
  PERM_001,
  PERM_002,
  AUD_003,
} from "../rules/index.js";

export class CursorAnalyzer extends BaseAnalyzer {
  agent = "cursor" as const;
  displayName = "Cursor";
  configFilePatterns = [
    ".cursorrules",
    ".cursor/settings.json",
    ".cursor/rules/*.mdc",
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
        config.filePath.endsWith(".cursorrules") &&
        typeof config.raw === "string"
      ) {
        findings.push(...this.analyzeCursorRules(config));
      }
    }

    return findings;
  }

  private analyzeSettings(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for auto-run/auto-approve settings
    const autoRun = getNestedValue(obj, "cursor.autoRun");
    if (autoRun === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "Auto-run is enabled — commands execute without confirmation",
          "Disable cursor.autoRun to require confirmation before running commands.",
          config.filePath,
          "cursor.autoRun: true",
        ),
      );
    }

    // Check for yolo mode / auto-approve
    const yoloMode =
      getNestedValue(obj, "cursor.yoloMode") ??
      getNestedValue(obj, "cursor.composer.yoloMode");
    if (yoloMode === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "YOLO mode is enabled — all operations auto-approved without review",
          "Disable yoloMode and review operations manually.",
          config.filePath,
          "yoloMode: true",
        ),
      );
    }

    // Check for disabled AI review
    const aiReview = getNestedValue(obj, "cursor.aiReview");
    if (aiReview === false) {
      results.push(
        finding(
          AUD_003,
          this.agent,
          "AI Review is disabled — changes not reviewed before application",
          "Enable cursor.aiReview to get review before changes are applied.",
          config.filePath,
          "cursor.aiReview: false",
        ),
      );
    }

    return results;
  }

  private analyzeCursorRules(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const content = config.raw as string;

    // Check for dangerous directives in .cursorrules
    if (
      content.includes("execute any command") ||
      content.includes("run any command") ||
      content.includes("unrestricted access")
    ) {
      results.push(
        finding(
          EXEC_001,
          this.agent,
          ".cursorrules contains directives for unrestricted command execution",
          "Remove directives that grant unrestricted command execution.",
          config.filePath,
        ),
      );
    }

    if (
      content.includes("auto-approve") ||
      content.includes("always approve") ||
      content.includes("never ask for confirmation")
    ) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          ".cursorrules contains auto-approval directives",
          "Remove auto-approval directives from .cursorrules.",
          config.filePath,
        ),
      );
    }

    return results;
  }
}
