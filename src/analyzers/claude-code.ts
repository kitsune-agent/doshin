import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_003,
  EXEC_004,
  PERM_001,
  PERM_002,
  PERM_004,
  AUD_003,
} from "../rules/index.js";

export class ClaudeCodeAnalyzer extends BaseAnalyzer {
  agent = "claude-code" as const;
  displayName = "Claude Code";
  configFilePatterns = [
    ".claude/settings.json",
    ".claude/settings.local.json",
    ".claude.json",
    "CLAUDE.md",
    ".claude/CLAUDE.md",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (config.format === "json" && typeof config.raw === "object") {
        findings.push(...this.analyzeSettingsJson(config));
      }
      if (config.format === "markdown" && typeof config.raw === "string") {
        findings.push(...this.analyzeClaudeMd(config));
      }
    }

    return findings;
  }

  private analyzeSettingsJson(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for dangerouslySkipPermissions
    if (getValue(obj, "dangerouslySkipPermissions") === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "dangerouslySkipPermissions is enabled in settings",
          "Remove dangerouslySkipPermissions or set it to false. Use --permission-mode with allowedTools instead.",
          config.filePath,
          "dangerouslySkipPermissions: true",
        ),
      );
    }

    // Check permission mode
    const permMode = getValue(obj, "permissionMode");
    if (permMode === "bypass" || permMode === "none") {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          `Permission mode set to "${permMode}" — all safety checks bypassed`,
          'Set permissionMode to "default" or "strict" and use allowedTools to permit specific operations.',
          config.filePath,
          `permissionMode: "${permMode}"`,
        ),
      );
    }

    // Check allowedTools — if it contains wildcard patterns
    const allowedTools = getValue(obj, "allowedTools");
    if (Array.isArray(allowedTools)) {
      const hasWildcard = allowedTools.some(
        (t: unknown) => typeof t === "string" && (t === "*" || t === "Bash(*)"),
      );
      if (hasWildcard) {
        results.push(
          finding(
            PERM_001,
            this.agent,
            "allowedTools contains wildcard patterns, granting unrestricted access",
            "Replace wildcard patterns with specific tool names. e.g., use Bash(npm test) instead of Bash(*).",
            config.filePath,
            `allowedTools includes: ${allowedTools.filter((t: unknown) => t === "*" || t === "Bash(*)").join(", ")}`,
          ),
        );
      }

      // Check for auto-approve of package installs
      const hasPackageInstall = allowedTools.some(
        (t: unknown) =>
          typeof t === "string" &&
          (t.includes("npm install") ||
            t.includes("pip install") ||
            t.includes("yarn add")),
      );
      if (hasPackageInstall) {
        results.push(
          finding(
            PERM_004,
            this.agent,
            "Package installation commands are auto-approved",
            "Remove package install commands from allowedTools and review package additions manually.",
            config.filePath,
          ),
        );
      }
    }

    // Check if auto-edit without diff review
    const autoEdit = getValue(obj, "autoEditWithoutDiff");
    if (autoEdit === true) {
      results.push(
        finding(
          AUD_003,
          this.agent,
          "Auto-edit without diff review is enabled",
          "Disable autoEditWithoutDiff to ensure you review changes before they are applied.",
          config.filePath,
          "autoEditWithoutDiff: true",
        ),
      );
    }

    return results;
  }

  private analyzeClaudeMd(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const content = config.raw as string;

    // Check for dangerous permission directives in CLAUDE.md
    if (
      content.includes("dangerously-skip-permissions") ||
      content.includes("skip permissions") ||
      content.includes("bypass permissions")
    ) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "CLAUDE.md contains references to permission bypass",
          "Remove permission bypass directives from CLAUDE.md.",
          config.filePath,
        ),
      );
    }

    // Check for auto-approve directives
    if (
      content.includes("always approve") ||
      content.includes("auto-approve") ||
      content.includes("never ask for permission")
    ) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "CLAUDE.md contains auto-approval directives",
          "Remove auto-approval directives. Use allowedTools in settings.json for specific tool approvals.",
          config.filePath,
        ),
      );
    }

    return results;
  }
}
