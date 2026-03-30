import { createRule } from "./types.js";

export const CRED_001 = createRule({
  id: "DOSHIN-CRED-001",
  title: "API key found in configuration file",
  description:
    "An API key or token was found directly in an agent configuration file instead of using environment variables or a secret manager.",
  severity: "critical",
  category: "CREDENTIALS",
  applicableAgents: [
    "claude-code",
    "cursor",
    "windsurf",
    "codex",
    "cline",
    "aider",
    "continue",
    "openclaw",
  ],
  cwe: "CWE-798",
});

export const CRED_002 = createRule({
  id: "DOSHIN-CRED-002",
  title: "Tokens/secrets in plaintext config",
  description:
    "Sensitive tokens or secrets are stored in plaintext in the configuration file.",
  severity: "critical",
  category: "CREDENTIALS",
  applicableAgents: [
    "claude-code",
    "cursor",
    "windsurf",
    "codex",
    "cline",
    "aider",
    "continue",
    "openclaw",
  ],
  cwe: "CWE-312",
});

export const CRED_003 = createRule({
  id: "DOSHIN-CRED-003",
  title: "Config files with overly permissive file permissions",
  description:
    "Agent configuration files are readable by other users on the system, potentially exposing sensitive settings.",
  severity: "high",
  category: "CREDENTIALS",
  applicableAgents: [
    "claude-code",
    "cursor",
    "windsurf",
    "codex",
    "cline",
    "aider",
    "continue",
    "openclaw",
  ],
  cwe: "CWE-276",
});

export const CRED_004 = createRule({
  id: "DOSHIN-CRED-004",
  title: "No credential rotation policy",
  description:
    "No credential rotation or expiry policy is configured for API keys used by the agent.",
  severity: "info",
  category: "CREDENTIALS",
  applicableAgents: [
    "claude-code",
    "cursor",
    "windsurf",
    "codex",
    "cline",
    "aider",
    "continue",
    "openclaw",
  ],
});
