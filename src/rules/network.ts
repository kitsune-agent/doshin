import { createRule } from "./types.js";

export const NET_001 = createRule({
  id: "DOSHIN-NET-001",
  title: "Unrestricted outbound network access",
  description:
    "The agent has unrestricted outbound network access with no domain or IP restrictions.",
  severity: "medium",
  category: "NETWORK",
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
  cwe: "CWE-668",
});

export const NET_002 = createRule({
  id: "DOSHIN-NET-002",
  title: "No domain allowlist for API calls",
  description:
    "No domain allowlist is configured for outbound API calls made by the agent.",
  severity: "medium",
  category: "NETWORK",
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
  cwe: "CWE-668",
});

export const NET_003 = createRule({
  id: "DOSHIN-NET-003",
  title: "Agent can make requests to internal/private networks",
  description:
    "The agent is not restricted from making requests to internal or private network addresses (e.g., 10.x, 192.168.x, localhost).",
  severity: "high",
  category: "NETWORK",
  applicableAgents: ["codex", "openclaw"],
  cwe: "CWE-918",
});
