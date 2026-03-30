import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_003,
  SAND_001,
  SAND_002,
  SAND_003,
  NET_003,
  PERM_002,
} from "../rules/index.js";

export class CodexAnalyzer extends BaseAnalyzer {
  agent = "codex" as const;
  displayName = "Codex CLI";
  configFilePatterns = [
    ".codex/config.json",
    ".codex/settings.json",
    "codex.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (typeof config.raw === "object") {
        findings.push(...this.analyzeCodexConfig(config));
      }
    }

    return findings;
  }

  private analyzeCodexConfig(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check for full-auto mode
    const fullAuto = getValue(obj, "fullAuto") ?? getValue(obj, "full_auto");
    if (fullAuto === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "Full auto mode is enabled — all operations execute without approval",
          "Disable full_auto mode. Use selective auto-approval for specific safe operations.",
          config.filePath,
          "fullAuto: true",
        ),
      );
    }

    // Check for auto-approve
    const autoApprove = getValue(obj, "autoApprove");
    if (autoApprove === true) {
      results.push(
        finding(
          PERM_002,
          this.agent,
          "Auto-approve is enabled for all operations",
          "Disable autoApprove and review operations manually.",
          config.filePath,
          "autoApprove: true",
        ),
      );
    }

    // Check sandbox settings
    const sandbox = getValue(obj, "sandbox");
    if (sandbox === false || sandbox === "none") {
      results.push(
        finding(
          SAND_001,
          this.agent,
          "Sandboxing is disabled — agent runs with full host access",
          'Enable sandboxing by setting sandbox to "docker" or "firecracker".',
          config.filePath,
          `sandbox: ${sandbox}`,
        ),
      );
    }

    // Check for host mounts in sandbox config
    const mounts = getValue(obj, "mounts") ?? getNestedValue(obj, "sandbox.mounts");
    if (Array.isArray(mounts)) {
      const dangerousMounts = mounts.filter(
        (m: unknown) =>
          typeof m === "string" &&
          (m.includes("/etc") ||
            m.includes("/root") ||
            m.includes("/home") ||
            m === "/" ||
            m.startsWith("/var")),
      );
      if (dangerousMounts.length > 0) {
        results.push(
          finding(
            SAND_002,
            this.agent,
            "Sandbox has mounts to sensitive host directories",
            "Remove mounts to sensitive directories. Only mount the project directory.",
            config.filePath,
            `mounts: ${dangerousMounts.join(", ")}`,
          ),
        );
      }
    }

    // Check network settings
    const network = getNestedValue(obj, "sandbox.network");
    if (network === "host" || network === "unrestricted") {
      results.push(
        finding(
          SAND_003,
          this.agent,
          "Sandbox network is unrestricted — agent can access any network",
          'Set sandbox.network to "none" or configure a network allowlist.',
          config.filePath,
          `sandbox.network: ${network}`,
        ),
      );
    }

    return results;
  }
}
