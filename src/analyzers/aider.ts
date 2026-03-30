import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue } from "../utils/config-parser.js";
import {
  EXEC_003,
  PERM_002,
  AUD_003,
} from "../rules/index.js";

export class AiderAnalyzer extends BaseAnalyzer {
  agent = "aider" as const;
  displayName = "Aider";
  configFilePatterns = [
    ".aider.conf.yml",
    ".aider.conf.yaml",
    ".aider/settings.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (typeof config.raw === "object") {
        findings.push(...this.analyzeAiderConfig(config));
      }
      if (typeof config.raw === "string") {
        findings.push(...this.analyzeAiderYamlText(config));
      }
    }

    return findings;
  }

  private analyzeAiderConfig(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for yes-always (auto-approve all)
    const yesAlways =
      getValue(obj, "yes-always") ?? getValue(obj, "yes_always");
    if (yesAlways === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "yes-always is enabled — all prompts auto-confirmed",
          "Remove yes-always from config. Review and confirm operations individually.",
          config.filePath,
          "yes-always: true",
        ),
      );
    }

    // Check for auto-commits without review
    const autoCommits = getValue(obj, "auto-commits");
    if (autoCommits === true) {
      // auto-commits is less severe since git is versioned, but worth noting
    }

    // Check for no-suggest-shell-commands
    const autoShell = getValue(obj, "run-shell-commands");
    if (autoShell === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "Shell command execution is auto-approved",
          'Set run-shell-commands to false or remove it. Use "suggest-shell-commands" instead.',
          config.filePath,
          "run-shell-commands: true",
        ),
      );
    }

    // Check for no-diff / skip-diff
    const noDiff = getValue(obj, "no-diff") ?? getValue(obj, "skip-diff");
    if (noDiff === true) {
      results.push(
        finding(
          AUD_003,
          this.agent,
          "Diff display is disabled — changes applied without visual review",
          "Remove no-diff setting to see diffs before applying changes.",
          config.filePath,
          "no-diff: true",
        ),
      );
    }

    return results;
  }

  private analyzeAiderYamlText(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const content = config.raw as string;

    if (/yes-always:\s*true/i.test(content)) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "yes-always is enabled — all prompts auto-confirmed",
          "Remove yes-always from config.",
          config.filePath,
          "yes-always: true",
        ),
      );
    }

    return results;
  }
}
