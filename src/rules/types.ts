import type { Rule } from "../types.js";

export type RuleRegistry = Map<string, Rule>;

export function createRule(rule: Rule): Rule {
  return rule;
}
