import type { ScanResult, Finding, Severity } from "../types.js";

// SARIF v2.1.0 output for GitHub Code Scanning integration
export function formatSarif(result: ScanResult): string {
  const sarif = {
    $schema:
      "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/main/sarif-2.1/schema/sarif-schema-2.1.0.json",
    version: "2.1.0",
    runs: [
      {
        tool: {
          driver: {
            name: "doshin",
            version: "0.1.0",
            informationUri: "https://github.com/kitsune-agent/doshin",
            rules: getUniqueRules(result.findings),
          },
        },
        results: result.findings.map((f) => ({
          ruleId: f.rule.id,
          level: severityToSarif(f.rule.severity),
          message: {
            text: `${f.message}\n\nFix: ${f.fixSuggestion}`,
          },
          locations: f.filePath
            ? [
                {
                  physicalLocation: {
                    artifactLocation: {
                      uri: f.filePath,
                    },
                  },
                },
              ]
            : [],
        })),
      },
    ],
  };

  return JSON.stringify(sarif, null, 2);
}

function severityToSarif(
  severity: Severity,
): "error" | "warning" | "note" | "none" {
  switch (severity) {
    case "critical":
    case "high":
      return "error";
    case "medium":
      return "warning";
    case "low":
    case "info":
      return "note";
  }
}

function getUniqueRules(findings: Finding[]) {
  const seen = new Set<string>();
  const rules: Array<{
    id: string;
    name: string;
    shortDescription: { text: string };
    fullDescription: { text: string };
    properties?: { tags: string[] };
  }> = [];

  for (const f of findings) {
    if (seen.has(f.rule.id)) continue;
    seen.add(f.rule.id);

    const rule: (typeof rules)[number] = {
      id: f.rule.id,
      name: f.rule.title,
      shortDescription: { text: f.rule.title },
      fullDescription: { text: f.rule.description },
    };

    if (f.rule.cwe) {
      rule.properties = { tags: [`external/cwe/${f.rule.cwe}`] };
    }

    rules.push(rule);
  }

  return rules;
}
