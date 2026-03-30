import type { AgentConfig, Finding } from "../types.js";
import { BaseAnalyzer, finding } from "./base.js";
import { getValue, getNestedValue } from "../utils/config-parser.js";
import {
  EXEC_003,
  PERM_001,
  PERM_002,
  SAND_001,
  SAND_004,
  NET_003,
} from "../rules/index.js";

export class OpenClawAnalyzer extends BaseAnalyzer {
  agent = "openclaw" as const;
  displayName = "OpenClaw";
  configFilePatterns = [
    "openclaw.json",
    ".openclaw/config.json",
    ".openclaw/settings.json",
  ];

  analyzeConfig(configs: AgentConfig[]): Finding[] {
    const findings: Finding[] = [];

    for (const config of configs) {
      if (typeof config.raw === "object") {
        findings.push(...this.analyzeOpenClawConfig(config));
      }
    }

    return findings;
  }

  private analyzeOpenClawConfig(config: AgentConfig): Finding[] {
    const results: Finding[] = [];
    const obj = config.raw as Record<string, unknown>;

    // Check permissions
    const permissions = getValue(obj, "permissions");
    if (typeof permissions === "object" && permissions !== null) {
      const perms = permissions as Record<string, unknown>;

      // All permissions granted
      if (getValue(perms, "all") === true || getValue(perms, "*") === true) {
        results.push(
          finding(
            PERM_001,
            this.agent,
            "All permissions granted to agent",
            "Restrict permissions to only what is needed. Remove wildcard permission grants.",
            config.filePath,
            'permissions.all: true or permissions["*"]: true',
          ),
        );
      }

      // Auto-approve enabled
      if (getValue(perms, "autoApprove") === true) {
        results.push(
          finding(
            PERM_002,
            this.agent,
            "Auto-approve enabled for all operations",
            "Disable autoApprove and review operations manually.",
            config.filePath,
            "permissions.autoApprove: true",
          ),
        );
      }
    }

    // Check tool policies
    const toolPolicies = getValue(obj, "toolPolicies");
    if (typeof toolPolicies === "object" && toolPolicies !== null) {
      const policies = toolPolicies as Record<string, unknown>;
      const defaultPolicy = getValue(policies, "default");
      if (defaultPolicy === "allow" || defaultPolicy === "auto") {
        results.push(
          finding(
            PERM_001,
            this.agent,
            `Default tool policy is "${defaultPolicy}" — all tools allowed by default`,
            'Set default tool policy to "deny" or "prompt" and explicitly allow needed tools.',
            config.filePath,
            `toolPolicies.default: "${defaultPolicy}"`,
          ),
        );
      }
    }

    // Check sandbox
    const sandbox = getValue(obj, "sandbox");
    if (sandbox === false || sandbox === "none") {
      results.push(
        finding(
          SAND_001,
          this.agent,
          "Sandboxing is disabled",
          "Enable sandboxing for agent execution isolation.",
          config.filePath,
          `sandbox: ${sandbox}`,
        ),
      );
    }

    // Check for privileged mode
    const privileged = getNestedValue(obj, "sandbox.privileged");
    if (privileged === true) {
      results.push(
        finding(
          SAND_004,
          this.agent,
          "Sandbox running in privileged mode — escape vectors present",
          "Disable privileged mode in sandbox configuration.",
          config.filePath,
          "sandbox.privileged: true",
        ),
      );
    }

    // Check for bypass mode
    const bypass = getValue(obj, "bypassSecurity") ?? getValue(obj, "bypass");
    if (bypass === true) {
      results.push(
        finding(
          EXEC_003,
          this.agent,
          "Security bypass mode is enabled",
          "Disable bypassSecurity/bypass mode.",
          config.filePath,
          "bypassSecurity: true",
        ),
      );
    }

    // Check webhook/hook access
    const hooks = getValue(obj, "hooks");
    if (typeof hooks === "object" && hooks !== null) {
      const hooksObj = hooks as Record<string, unknown>;
      const unrestricted = getValue(hooksObj, "unrestricted");
      if (unrestricted === true) {
        results.push(
          finding(
            NET_003,
            this.agent,
            "Unrestricted webhook access — agent can call any endpoint",
            "Configure a webhook allowlist to restrict outbound calls.",
            config.filePath,
            "hooks.unrestricted: true",
          ),
        );
      }
    }

    return results;
  }
}
