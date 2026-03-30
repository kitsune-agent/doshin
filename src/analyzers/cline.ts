import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_001,
  EXEC_003,
  PERM_002,
  PERM_004,
  AUD_003,
} from "../rules/index.js";

export class ClineAnalyzer extends BaseAnalyzer {
  agent = "cline" as const;
  displayName = "Cline";
  configFilePatterns = [
    ".vscode/settings.json",
    ".cline/settings.json",
    "cline.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (typeof config.raw === "object") {
        findings.push(...this.analyzeClineConfig(config));
      }
    }

    return findings;
  }

  private analyzeClineConfig(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for Cline-specific settings (often nested under "cline" key in VS Code settings)
    const clineSettings =
      (getValue(obj, "cline") as Record<string, unknown>) ?? obj;

    // alwaysAllowExecute
    const alwaysAllowExecute =
      getValue(clineSettings, "alwaysAllowExecute") ??
      getNestedValue(obj, "cline.alwaysAllowExecute");
    if (alwaysAllowExecute === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "alwaysAllowExecute is enabled — all commands run without approval",
          "Set alwaysAllowExecute to false and review commands before execution.",
          config.filePath,
          "alwaysAllowExecute: true",
        ),
      );
    }

    // alwaysAllowWrite
    const alwaysAllowWrite =
      getValue(clineSettings, "alwaysAllowWrite") ??
      getNestedValue(obj, "cline.alwaysAllowWrite");
    if (alwaysAllowWrite === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "alwaysAllowWrite is enabled — file writes auto-approved",
          "Set alwaysAllowWrite to false to review file changes before they are applied.",
          config.filePath,
          "alwaysAllowWrite: true",
        ),
      );
    }

    // alwaysAllowReadOnly — less severe but still worth noting
    const alwaysAllowReadOnly =
      getValue(clineSettings, "alwaysAllowReadOnly") ??
      getNestedValue(obj, "cline.alwaysAllowReadOnly");
    // This is generally acceptable, skip

    // autoApproveReadonly
    const autoApprove =
      getValue(clineSettings, "autoApprove") ??
      getNestedValue(obj, "cline.autoApprove");
    if (autoApprove === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "Auto-approve is enabled for all Cline operations",
          "Disable auto-approve and review operations individually.",
          config.filePath,
          "autoApprove: true",
        ),
      );
    }

    // Check for unrestricted command execution
    const allowedCommands = getValue(clineSettings, "allowedCommands");
    const alwaysAllow = getValue(clineSettings, "alwaysAllowExecute");
    if (alwaysAllow === true && !allowedCommands) {
      results.push(
        finding(
          EXEC_001,
          this.agent,
          "Unrestricted command execution — no command allowlist and auto-execute enabled",
          "Either disable alwaysAllowExecute or configure an allowedCommands list.",
          config.filePath,
        ),
      );
    }

    // Check for auto-approve of installs
    const alwaysAllowInstall =
      getValue(clineSettings, "alwaysAllowInstall") ??
      getNestedValue(obj, "cline.alwaysAllowInstall");
    if (alwaysAllowInstall === true) {
      results.push(
        finding(
          PERM_004,
          this.agent,
          "Package installation is auto-approved",
          "Set alwaysAllowInstall to false to review package installations.",
          config.filePath,
          "alwaysAllowInstall: true",
        ),
      );
    }

    return results;
  }
}
