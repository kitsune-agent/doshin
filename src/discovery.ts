import { existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { homedir } from "node:os";
import type { AgentConfig, AgentType } from "./types.js";
import { ALL_ANALYZERS } from "./analyzers/index.js";
import { parseConfigFile } from "./utils/config-parser.js";

interface DiscoveryResult {
  configs: AgentConfig[];
  agentsFound: AgentType[];
}

// Discover agent config files in a directory and optionally the home directory
export function discoverConfigs(
  directory: string,
  filterAgents?: AgentType[],
): DiscoveryResult {
  const resolvedDir = resolve(directory);
  const configs: AgentConfig[] = [];
  const agentsFound = new Set<AgentType>();

  const analyzers = filterAgents
    ? ALL_ANALYZERS.filter((a) => filterAgents.includes(a.agent))
    : ALL_ANALYZERS;

  for (const analyzer of analyzers) {
    for (const pattern of analyzer.configFilePatterns) {
      // Check in project directory
      const projectPath = join(resolvedDir, pattern);
      const found = resolveGlobPattern(projectPath);
      for (const filePath of found) {
        const config = parseConfigFile(filePath, analyzer.agent);
        if (config) {
          configs.push(config);
          agentsFound.add(analyzer.agent);
        }
      }

      // Also check home directory for user-level configs
      const home = homedir();
      if (resolvedDir !== home) {
        const homePath = join(home, pattern);
        const homeFound = resolveGlobPattern(homePath);
        for (const filePath of homeFound) {
          // Don't duplicate if already found
          if (!configs.some((c) => c.filePath === filePath)) {
            const config = parseConfigFile(filePath, analyzer.agent);
            if (config) {
              configs.push(config);
              agentsFound.add(analyzer.agent);
            }
          }
        }
      }
    }
  }

  return {
    configs,
    agentsFound: [...agentsFound],
  };
}

// Simple glob resolution — handles basic patterns with * wildcards
function resolveGlobPattern(pattern: string): string[] {
  // If no wildcards, just check if file exists
  if (!pattern.includes("*")) {
    if (existsSync(pattern) && statSync(pattern).isFile()) {
      return [pattern];
    }
    return [];
  }

  // Handle patterns like "dir/*.ext"
  const parts = pattern.split("/");
  const wildcardIdx = parts.findIndex((p) => p.includes("*"));
  if (wildcardIdx === -1) return [];

  const baseDir = parts.slice(0, wildcardIdx).join("/");
  const wildcardPart = parts[wildcardIdx]!;

  if (!existsSync(baseDir) || !statSync(baseDir).isDirectory()) {
    return [];
  }

  // Convert wildcard to regex
  const regex = new RegExp(
    "^" + wildcardPart.replace(/\*/g, ".*").replace(/\./g, "\\.") + "$",
  );

  try {
    const entries = readdirSync(baseDir);
    const results: string[] = [];
    for (const entry of entries) {
      if (regex.test(entry)) {
        const fullPath = join(baseDir, entry);
        if (existsSync(fullPath) && statSync(fullPath).isFile()) {
          results.push(fullPath);
        }
      }
    }
    return results;
  } catch {
    return [];
  }
}
