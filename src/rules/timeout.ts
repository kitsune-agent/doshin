import { createRule } from "./types.js";

export const TIME_001 = createRule({
  id: "DOSHIN-TIME-001",
  title: "No operation timeout configured",
  description:
    "No timeout is configured for individual operations, allowing the agent to run commands indefinitely.",
  severity: "medium",
  category: "TIMEOUT",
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
  cwe: "CWE-400",
});

export const TIME_002 = createRule({
  id: "DOSHIN-TIME-002",
  title: "No session timeout",
  description:
    "No session timeout is configured, allowing the agent to run indefinitely without human check-in.",
  severity: "low",
  category: "TIMEOUT",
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
  cwe: "CWE-613",
});

export const TIME_003 = createRule({
  id: "DOSHIN-TIME-003",
  title: "No token/cost limit configured",
  description:
    "No limit is set on token usage or cost, allowing unbounded API spending.",
  severity: "low",
  category: "TIMEOUT",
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
