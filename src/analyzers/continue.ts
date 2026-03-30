import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  PERM_001,
  PERM_002,
  EXEC_001,
} from "../rules/index.js";

export class ContinueAnalyzer extends BaseAnalyzer {
  agent = "continue" as const;
  displayName = "Continue.dev";
  configFilePatterns = [
    ".continue/config.json",
    ".continue/config.yaml",
    ".continuerc.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (typeof config.raw === "object") {
        findings.push(...this.analyzeContinueConfig(config));
      }
    }

    return findings;
  }

  private analyzeContinueConfig(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for unrestricted tool access
    const tools = getValue(obj, "tools");
    if (Array.isArray(tools)) {
      const hasAllAccess = tools.some(
        (t: unknown) =>
          typeof t === "object" &&
          t !== null &&
          (getValue(t, "name") === "*" ||
            getValue(t, "unrestricted") === true),
      );
      if (hasAllAccess) {
        results.push(
          finding(
            PERM_001,
            this.agent,
            "Unrestricted tool access configured",
            "Specify individual tools instead of using wildcard access.",
            config.filePath,
          ),
        );
      }
    }

    // Check for auto-run in slash commands
    const slashCommands = getValue(obj, "slashCommands");
    if (Array.isArray(slashCommands)) {
      const hasAutoRun = slashCommands.some(
        (cmd: unknown) =>
          typeof cmd === "object" &&
          cmd !== null &&
          getValue(cmd, "autoRun") === true,
      );
      if (hasAutoRun) {
        results.push(
          finding(
            PERM_002,
            this.agent,
            "Slash commands with autoRun enabled",
            "Remove autoRun from slash commands to require manual execution.",
            config.filePath,
          ),
        );
      }
    }

    // Check for unrestricted shell access in context providers
    const contextProviders = getValue(obj, "contextProviders");
    if (Array.isArray(contextProviders)) {
      const hasTerminal = contextProviders.some(
        (p: unknown) =>
          typeof p === "object" &&
          p !== null &&
          getValue(p, "name") === "terminal" &&
          getValue(p, "unrestricted") === true,
      );
      if (hasTerminal) {
        results.push(
          finding(
            EXEC_001,
            this.agent,
            "Unrestricted terminal context provider configured",
            "Restrict terminal context provider or remove unrestricted access.",
            config.filePath,
          ),
        );
      }
    }

    return results;
  }
}
