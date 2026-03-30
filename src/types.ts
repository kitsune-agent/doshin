// Core types for doshin — agent configuration security scanner

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type RuleCategory =
  | "FILESYSTEM"
  | "EXECUTION"
  | "CREDENTIALS"
  | "PERMISSIONS"
  | "SANDBOX"
  | "NETWORK"
  | "TIMEOUT"
  | "AUDIT";

export type AgentType =
  | "claude-code"
  | "cursor"
  | "windsurf"
  | "codex"
  | "cline"
  | "aider"
  | "continue"
  | "openclaw";

export interface Rule {
  id: string; // e.g. DOSHIN-EXEC-001
  title: string;
  description: string;
  severity: Severity;
  category: RuleCategory;
  applicableAgents: AgentType[];
  cwe?: string; // e.g. CWE-732
  references?: string[];
}

export interface Finding {
  rule: Rule;
  agent: AgentType;
  message: string;
  filePath?: string;
  fixSuggestion: string;
  evidence?: string; // The specific config value or line that triggered the finding
}

export interface AgentConfig {
  agent: AgentType;
  filePath: string;
  raw: unknown; // Parsed config content
  format: "json" | "yaml" | "toml" | "env" | "markdown" | "text";
}

export interface ScanResult {
  directory: string;
  timestamp: string;
  agentsFound: AgentType[];
  configs: AgentConfig[];
  findings: Finding[];
  duration: number; // milliseconds
}

export interface ScanOptions {
  directory: string;
  agents?: AgentType[];
  severities?: Severity[];
  format?: ReportFormat;
  ci?: boolean;
  failOn?: Severity;
  fix?: boolean;
}

export type ReportFormat = "text" | "json" | "sarif" | "markdown";

export interface Analyzer {
  agent: AgentType;
  displayName: string;
  configFilePatterns: string[]; // Glob patterns for config discovery
  analyze(configs: AgentConfig[]): Finding[];
}

export const SEVERITY_ORDER: Record<Severity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

export const ALL_AGENTS: AgentType[] = [
  "claude-code",
  "cursor",
  "windsurf",
  "codex",
  "cline",
  "aider",
  "continue",
  "openclaw",
];
