import { createRule } from "./types.js";

export const EXEC_001 = createRule({
  id: "DOSHIN-EXEC-001",
  title: "Unrestricted shell command execution",
  description:
    "The agent can execute arbitrary shell commands without any restrictions or allowlist.",
  severity: "critical",
  category: "EXECUTION",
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
  cwe: "CWE-78",
});

export const EXEC_002 = createRule({
  id: "DOSHIN-EXEC-002",
  title: "No command allowlist/blocklist configured",
  description:
    "No command allowlist or blocklist is configured to restrict which commands the agent can run.",
  severity: "high",
  category: "EXECUTION",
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
  cwe: "CWE-78",
});

export const EXEC_003 = createRule({
  id: "DOSHIN-EXEC-003",
  title: "Permission bypass mode enabled",
  description:
    "A permission bypass mode is enabled (e.g., --dangerously-skip-permissions, auto-approve all), disabling security guardrails.",
  severity: "critical",
  category: "EXECUTION",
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
  cwe: "CWE-732",
});

export const EXEC_004 = createRule({
  id: "DOSHIN-EXEC-004",
  title: "Agent can modify its own config files",
  description:
    "The agent has write access to its own configuration files, allowing it to escalate its own permissions.",
  severity: "high",
  category: "EXECUTION",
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
  cwe: "CWE-269",
});
