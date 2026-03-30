import { createRule } from "./types.js";

export const SAND_001 = createRule({
  id: "DOSHIN-SAND-001",
  title: "No sandboxing configured",
  description:
    "The agent runs without any sandboxing or isolation, having full access to the host system.",
  severity: "high",
  category: "SANDBOX",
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
  cwe: "CWE-693",
});

export const SAND_002 = createRule({
  id: "DOSHIN-SAND-002",
  title: "Docker/container sandbox with host mounts",
  description:
    "A container sandbox is configured but uses host volume mounts that may expose sensitive host files.",
  severity: "medium",
  category: "SANDBOX",
  applicableAgents: ["codex", "openclaw"],
  cwe: "CWE-693",
});

export const SAND_003 = createRule({
  id: "DOSHIN-SAND-003",
  title: "Network access not restricted in sandbox",
  description:
    "The sandbox environment does not restrict network access, allowing the agent to make arbitrary network requests.",
  severity: "medium",
  category: "SANDBOX",
  applicableAgents: ["codex", "openclaw"],
  cwe: "CWE-668",
});

export const SAND_004 = createRule({
  id: "DOSHIN-SAND-004",
  title: "Sandbox escape vectors present",
  description:
    "The sandbox configuration contains settings that could allow the agent to escape the sandbox (e.g., privileged mode, host PID namespace).",
  severity: "critical",
  category: "SANDBOX",
  applicableAgents: ["codex", "openclaw"],
  cwe: "CWE-693",
});
