import { createRule } from "./types.js";

export const FS_001 = createRule({
  id: "DOSHIN-FS-001",
  title: "Unrestricted file system access",
  description:
    "No path restrictions are configured, allowing the agent to read and write any file accessible to the user.",
  severity: "critical",
  category: "FILESYSTEM",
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

export const FS_002 = createRule({
  id: "DOSHIN-FS-002",
  title: "Access to sensitive directories not blocked",
  description:
    "The agent can access sensitive directories like ~/.ssh, ~/.aws, ~/.gnupg which may contain private keys and credentials.",
  severity: "high",
  category: "FILESYSTEM",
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
  cwe: "CWE-552",
});

export const FS_003 = createRule({
  id: "DOSHIN-FS-003",
  title: "No .gitignore-aware filtering",
  description:
    "The agent is not configured to respect .gitignore patterns, potentially allowing access to .env files and other ignored sensitive files.",
  severity: "medium",
  category: "FILESYSTEM",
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
  cwe: "CWE-200",
});

export const FS_004 = createRule({
  id: "DOSHIN-FS-004",
  title: "Write access to system directories",
  description:
    "The agent has write access to system directories like /etc, /usr, or similar locations that could modify system configuration.",
  severity: "critical",
  category: "FILESYSTEM",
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
