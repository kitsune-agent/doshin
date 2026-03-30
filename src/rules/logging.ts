import { createRule } from "./types.js";

export const AUD_001 = createRule({
  id: "DOSHIN-AUD-001",
  title: "No audit logging enabled",
  description:
    "Audit logging is not enabled, meaning agent actions are not recorded for review.",
  severity: "medium",
  category: "AUDIT",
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
  cwe: "CWE-778",
});

export const AUD_002 = createRule({
  id: "DOSHIN-AUD-002",
  title: "Agent actions not recorded",
  description:
    "Individual agent actions (file edits, commands, API calls) are not being recorded or logged.",
  severity: "medium",
  category: "AUDIT",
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
  cwe: "CWE-778",
});

export const AUD_003 = createRule({
  id: "DOSHIN-AUD-003",
  title: "No diff review before applying changes",
  description:
    "Changes are applied without showing a diff or requiring human review before execution.",
  severity: "high",
  category: "AUDIT",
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
  cwe: "CWE-862",
});
