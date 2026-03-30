import { createRule } from "./types.js";

export const PERM_001 = createRule({
  id: "DOSHIN-PERM-001",
  title: "All tools/capabilities enabled with no restrictions",
  description:
    "All agent tools and capabilities are enabled without any restrictions, giving the agent maximum access.",
  severity: "high",
  category: "PERMISSIONS",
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
  cwe: "CWE-250",
});

export const PERM_002 = createRule({
  id: "DOSHIN-PERM-002",
  title: "Auto-approval enabled for dangerous operations",
  description:
    "Dangerous operations like file writes, command execution, or network requests are automatically approved without human review.",
  severity: "critical",
  category: "PERMISSIONS",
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

export const PERM_003 = createRule({
  id: "DOSHIN-PERM-003",
  title: "No human-in-the-loop for external actions",
  description:
    "The agent can perform external actions (API calls, git pushes, deployments) without requiring human approval.",
  severity: "medium",
  category: "PERMISSIONS",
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

export const PERM_004 = createRule({
  id: "DOSHIN-PERM-004",
  title: "Agent can install packages without review",
  description:
    "The agent can install npm/pip/gem/etc. packages without human review, risking supply chain attacks.",
  severity: "high",
  category: "PERMISSIONS",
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
  cwe: "CWE-829",
});
