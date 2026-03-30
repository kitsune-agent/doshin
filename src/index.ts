import { Command } from "commander";
import type { AgentType, ReportFormat, Severity } from "./types.js";
import { ALL_AGENTS } from "./types.js";
import { scan, shouldFailCI } from "./scanner.js";
import { ALL_RULES, RULES_BY_ID, getRulesForAgent } from "./rules/index.js";
import { ALL_ANALYZERS } from "./analyzers/index.js";
import { formatText } from "./reporters/text.js";
import { formatJson } from "./reporters/json.js";
import { formatSarif } from "./reporters/sarif.js";
import { formatMarkdown } from "./reporters/markdown.js";
import { BOLD, RESET, DIM, SEVERITY_COLORS } from "./utils/severity.js";

const program = new Command();

program
  .name("doshin")
  .description("Universal AI agent configuration security scanner")
  .version("0.1.0");

// scan command
program
  .command("scan")
  .description("Scan a directory for agent configuration security issues")
  .argument("[directory]", "Directory to scan", ".")
  .option(
    "-a, --agent <agents>",
    "Comma-separated list of agents to scan (e.g., claude-code,cursor)",
  )
  .option(
    "-s, --severity <severities>",
    "Filter by severity (e.g., critical,high)",
  )
  .option(
    "-f, --format <format>",
    "Output format: text, json, sarif, markdown",
    "text",
  )
  .option("--ci", "CI mode: output machine-readable, exit non-zero on findings")
  .option(
    "--fail-on <severity>",
    "Exit non-zero if findings at or above this severity",
  )
  .option("--fix", "Show detailed fix suggestions for each finding")
  .action((directory: string, opts: Record<string, string | boolean | undefined>) => {
    const agents = opts["agent"]
      ? (opts["agent"] as string).split(",").map((a) => a.trim() as AgentType)
      : undefined;

    const severities = opts["severity"]
      ? (opts["severity"] as string).split(",").map((s) => s.trim() as Severity)
      : undefined;

    const format = (opts["format"] as ReportFormat) ?? "text";
    const ci = opts["ci"] === true;
    const failOn = opts["failOn"] as Severity | undefined;

    const result = scan({
      directory,
      agents,
      severities,
      format,
      ci,
      failOn,
    });

    // Format output
    let output: string;
    switch (format) {
      case "json":
        output = formatJson(result);
        break;
      case "sarif":
        output = formatSarif(result);
        break;
      case "markdown":
        output = formatMarkdown(result);
        break;
      default:
        output = formatText(result);
        break;
    }

    console.log(output);

    // CI exit code
    if (ci || failOn) {
      const threshold = failOn ?? "high";
      if (shouldFailCI(result, threshold)) {
        process.exit(1);
      }
    }
  });

// agents command
program
  .command("agents")
  .description("List all supported agents")
  .action(() => {
    console.log("");
    console.log(`${BOLD}Supported Agents${RESET}`);
    console.log("");

    for (const analyzer of ALL_ANALYZERS) {
      const ruleCount = getRulesForAgent(analyzer.agent).length;
      console.log(`  ${BOLD}${analyzer.displayName}${RESET} (${analyzer.agent})`);
      console.log(
        `  ${DIM}Config patterns:${RESET} ${analyzer.configFilePatterns.join(", ")}`,
      );
      console.log(`  ${DIM}Applicable rules:${RESET} ${ruleCount}`);
      console.log("");
    }
  });

// rules command
program
  .command("rules")
  .description("List all security rules")
  .option("-a, --agent <agent>", "Filter rules by agent type")
  .action((opts: Record<string, string | undefined>) => {
    const agentFilter = opts["agent"] as AgentType | undefined;
    const rules = agentFilter ? getRulesForAgent(agentFilter) : ALL_RULES;

    console.log("");
    console.log(`${BOLD}Security Rules${RESET}${agentFilter ? ` (${agentFilter})` : ""}`);
    console.log("");

    let currentCategory = "";
    for (const rule of rules) {
      if (rule.category !== currentCategory) {
        currentCategory = rule.category;
        console.log(`  ${BOLD}${currentCategory}${RESET}`);
      }

      const color = SEVERITY_COLORS[rule.severity];
      const sev = rule.severity.toUpperCase().padEnd(8);
      console.log(
        `    ${color}${sev}${RESET}  ${rule.id}  ${rule.title}`,
      );
    }

    console.log("");
    console.log(`${DIM}Total: ${rules.length} rules${RESET}`);
    console.log("");
  });

// explain command
program
  .command("explain")
  .description("Explain a specific rule")
  .argument("<rule-id>", "Rule ID (e.g., DOSHIN-EXEC-001)")
  .action((ruleId: string) => {
    const rule = RULES_BY_ID.get(ruleId);

    if (!rule) {
      console.error(`Unknown rule: ${ruleId}`);
      console.error(
        `Use "doshin rules" to see all available rules.`,
      );
      process.exit(1);
    }

    console.log("");
    console.log(`${BOLD}${rule.id}${RESET}: ${rule.title}`);
    console.log("");
    console.log(`${BOLD}Severity:${RESET} ${SEVERITY_COLORS[rule.severity]}${rule.severity.toUpperCase()}${RESET}`);
    console.log(`${BOLD}Category:${RESET} ${rule.category}`);
    console.log("");
    console.log(`${BOLD}Description:${RESET}`);
    console.log(`  ${rule.description}`);
    console.log("");
    console.log(`${BOLD}Applicable agents:${RESET}`);
    console.log(`  ${rule.applicableAgents.join(", ")}`);

    if (rule.cwe) {
      console.log("");
      console.log(`${BOLD}CWE:${RESET} ${rule.cwe}`);
    }

    console.log("");
  });

program.parse();
