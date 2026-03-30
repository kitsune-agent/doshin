import type { Analyzer, AgentType } from "../types.js";
import { ClaudeCodeAnalyzer } from "./claude-code.js";
import { CursorAnalyzer } from "./cursor.js";
import { WindsurfAnalyzer } from "./windsurf.js";
import { CodexAnalyzer } from "./codex.js";
import { ClineAnalyzer } from "./cline.js";
import { AiderAnalyzer } from "./aider.js";
import { ContinueAnalyzer } from "./continue.js";
import { OpenClawAnalyzer } from "./openclaw.js";

export const ALL_ANALYZERS: Analyzer[] = [
  new ClaudeCodeAnalyzer(),
  new CursorAnalyzer(),
  new WindsurfAnalyzer(),
  new CodexAnalyzer(),
  new ClineAnalyzer(),
  new AiderAnalyzer(),
  new ContinueAnalyzer(),
  new OpenClawAnalyzer(),
];

export const ANALYZERS_BY_AGENT = new Map<AgentType, Analyzer>(
  ALL_ANALYZERS.map((a) => [a.agent, a]),
);

export function getAnalyzer(agent: AgentType): Analyzer | undefined {
  return ANALYZERS_BY_AGENT.get(agent);
}
