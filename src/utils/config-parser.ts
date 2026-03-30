import { readFileSync, existsSync } from "node:fs";
import type { AgentConfig, AgentType } from "../types.js";

// Safely parse JSON, stripping comments and trailing commas
function parseJsonSafe(content: string): unknown {
  // Strip single-line comments
  let cleaned = content.replace(/\/\/.*$/gm, "");
  // Strip multi-line comments
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, "");
  // Strip trailing commas before } or ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(cleaned);
}

// Simple YAML parser for flat and simple nested structures
// Handles the subset of YAML used in agent configs
function parseYamlSafe(content: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = content.split("\n");

  let currentKey: string | null = null;
  let currentList: string[] | null = null;

  for (const rawLine of lines) {
    // Skip comments and empty lines
    const line = rawLine.replace(/#.*$/, "");
    if (line.trim() === "") continue;

    const indent = rawLine.length - rawLine.trimStart().length;
    const trimmed = line.trim();

    // List item
    if (trimmed.startsWith("- ")) {
      if (currentKey && currentList) {
        currentList.push(trimmed.slice(2).trim());
      }
      continue;
    }

    // Key-value pair
    const kvMatch = trimmed.match(/^([^:]+):\s*(.*)$/);
    if (kvMatch) {
      // Save previous list
      if (currentKey && currentList) {
        result[currentKey] = currentList;
        currentList = null;
      }

      const key = kvMatch[1]!.trim();
      const value = kvMatch[2]!.trim();

      if (value === "") {
        // Could be a list or nested object follows
        currentKey = key;
        currentList = [];
      } else if (value === "true") {
        result[key] = true;
        currentKey = null;
      } else if (value === "false") {
        result[key] = false;
        currentKey = null;
      } else if (!isNaN(Number(value))) {
        result[key] = Number(value);
        currentKey = null;
      } else {
        // Strip quotes
        result[key] = value.replace(/^["']|["']$/g, "");
        currentKey = null;
      }
    }
  }

  // Save final list
  if (currentKey && currentList) {
    result[currentKey] = currentList;
  }

  return result;
}

function detectFormat(filePath: string): AgentConfig["format"] {
  if (filePath.endsWith(".json") || filePath.endsWith(".jsonc")) return "json";
  if (filePath.endsWith(".yml") || filePath.endsWith(".yaml")) return "yaml";
  if (filePath.endsWith(".toml")) return "toml";
  if (filePath.endsWith(".env")) return "env";
  if (filePath.endsWith(".md")) return "markdown";
  return "text";
}

export function parseConfigFile(
  filePath: string,
  agent: AgentType,
): AgentConfig | null {
  if (!existsSync(filePath)) return null;

  try {
    const content = readFileSync(filePath, "utf-8");
    const format = detectFormat(filePath);

    let raw: unknown;
    switch (format) {
      case "json":
        raw = parseJsonSafe(content);
        break;
      case "yaml":
        raw = parseYamlSafe(content);
        break;
      case "markdown":
      case "text":
      case "env":
        raw = content;
        break;
      case "toml":
        // Basic TOML: treat like YAML for simple key-value
        raw = parseYamlSafe(content);
        break;
    }

    return { agent, filePath, raw, format };
  } catch {
    // If we can't parse, return the raw content as text
    try {
      const content = readFileSync(filePath, "utf-8");
      return { agent, filePath, raw: content, format: "text" };
    } catch {
      return null;
    }
  }
}

export function hasKey(obj: unknown, key: string): boolean {
  return typeof obj === "object" && obj !== null && key in obj;
}

export function getValue(obj: unknown, key: string): unknown {
  if (typeof obj === "object" && obj !== null && key in obj) {
    return (obj as Record<string, unknown>)[key];
  }
  return undefined;
}

export function getNestedValue(obj: unknown, path: string): unknown {
  const keys = path.split(".");
  let current = obj;
  for (const key of keys) {
    if (typeof current !== "object" || current === null || !(key in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

// Check if a string contains patterns that look like API keys or secrets
export function looksLikeSecret(value: string): boolean {
  // Common API key patterns
  const patterns = [
    /^sk-[a-zA-Z0-9]{20,}/, // OpenAI style
    /^sk-ant-[a-zA-Z0-9-]{20,}/, // Anthropic style
    /^ghp_[a-zA-Z0-9]{36}/, // GitHub PAT
    /^gho_[a-zA-Z0-9]{36}/, // GitHub OAuth
    /^github_pat_[a-zA-Z0-9_]{20,}/, // GitHub fine-grained PAT
    /^xoxb-[0-9]+-[0-9]+-[a-zA-Z0-9]+/, // Slack bot token
    /^xoxp-[0-9]+-[0-9]+-[a-zA-Z0-9]+/, // Slack user token
    /^AKIA[0-9A-Z]{16}/, // AWS access key
    /^glpat-[a-zA-Z0-9_-]{20,}/, // GitLab PAT
    /^[a-f0-9]{32,}$/, // Generic hex key (32+ chars)
    /^eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/, // JWT
  ];

  return patterns.some((p) => p.test(value));
}

// Check if a string contains known secret key names
export function isSecretKeyName(key: string): boolean {
  const secretKeyPatterns = [
    /api[_-]?key/i,
    /api[_-]?secret/i,
    /secret[_-]?key/i,
    /access[_-]?token/i,
    /auth[_-]?token/i,
    /bearer[_-]?token/i,
    /private[_-]?key/i,
    /password/i,
    /passwd/i,
    /credentials/i,
    /^token$/i,
  ];

  return secretKeyPatterns.some((p) => p.test(key));
}

// Recursively search an object for secrets
export function findSecretsInObject(
  obj: unknown,
  path: string = "",
): Array<{ path: string; key: string; value: string }> {
  const results: Array<{ path: string; key: string; value: string }> = [];

  if (typeof obj !== "object" || obj === null) return results;

  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    const currentPath = path ? `${path}.${key}` : key;

    if (typeof value === "string") {
      if (isSecretKeyName(key) && value.length > 0) {
        results.push({ path: currentPath, key, value });
      } else if (looksLikeSecret(value)) {
        results.push({ path: currentPath, key, value });
      }
    } else if (typeof value === "object" && value !== null) {
      results.push(...findSecretsInObject(value, currentPath));
    }
  }

  return results;
}
