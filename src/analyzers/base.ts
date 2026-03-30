import type { AgentConfig, AgentType, Analyzer, Finding, Rule } from "../types.js";
import {
  findSecretsInObject,
  getValue,
  getNestedValue,
} from "../utils/config-parser.js";
import {
  CRED_001,
  CRED_002,
} from "../rules/index.js";

// Helper to create a finding
export function finding(
  rule: Rule,
  agent: AgentType,
  message: string,
  fixSuggestion: string,
  filePath?: string,
  evidence?: string,
): Finding {
  return { rule, agent, message, filePath, fixSuggestion, evidence };
}

// Shared credential check — scans any config object for embedded secrets
export function checkCredentials(
  config: AgentConfig,
): Finding[] {
  const findings: Finding[] = [];

  if (typeof config.raw === "object" && config.raw !== null) {
    const secrets = findSecretsInObject(config.raw);
    for (const secret of secrets) {
      // Mask the value for evidence
      const masked =
        secret.value.slice(0, 4) + "..." + secret.value.slice(-4);
      findings.push(
        finding(
          CRED_001,
          config.agent,
          `API key or secret found at "${secret.path}" in ${config.filePath}`,
          "Move this secret to an environment variable or a secret manager. Never store secrets in config files.",
          config.filePath,
          `${secret.key}=${masked}`,
        ),
      );
    }
  }

  // Check raw text content for secrets
  if (typeof config.raw === "string") {
    const lines = config.raw.split("\n");
    for (const line of lines) {
      const match = line.match(
        /(?:api[_-]?key|secret|token|password|auth)\s*[:=]\s*["']?([^\s"']+)/i,
      );
      if (match?.[1] && match[1].length > 8) {
        const val = match[1];
        const masked = val.slice(0, 4) + "..." + val.slice(-4);
        findings.push(
          finding(
            CRED_002,
            config.agent,
            `Potential secret found in plaintext in ${config.filePath}`,
            "Move this secret to an environment variable or a secret manager.",
            config.filePath,
            masked,
          ),
        );
      }
    }
  }

  return findings;
}

export abstract class BaseAnalyzer implements Analyzer {
  abstract agent: AgentType;
  abstract displayName: string;
  abstract configFilePatterns: string[];

  abstract analyzeConfig(configs: AgentConfig[]): Finding[];

  analyze(configs: AgentConfig[]): Finding[] {
    const agentConfigs = configs.filter((c) => c.agent === this.agent);
    if (agentConfigs.length === 0) return [];

    const results: Finding[] = [];

    // Run agent-specific analysis
    results.push(...this.analyzeConfig(agentConfigs));

    // Run shared credential checks on all configs
    for (const config of agentConfigs) {
      results.push(...checkCredentials(config));
    }

    return results;
  }
}
