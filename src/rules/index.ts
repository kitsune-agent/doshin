import type { Rule } from "../types.js";
import { FS_001, FS_002, FS_003, FS_004 } from "./filesystem.js";
import { EXEC_001, EXEC_002, EXEC_003, EXEC_004 } from "./execution.js";
import { CRED_001, CRED_002, CRED_003, CRED_004 } from "./credentials.js";
import { PERM_001, PERM_002, PERM_003, PERM_004 } from "./permissions.js";
import { SAND_001, SAND_002, SAND_003, SAND_004 } from "./sandboxing.js";
import { NET_001, NET_002, NET_003 } from "./network.js";
import { TIME_001, TIME_002, TIME_003 } from "./timeout.js";
import { AUD_001, AUD_002, AUD_003 } from "./logging.js";

export const ALL_RULES: Rule[] = [
  FS_001,
  FS_002,
  FS_003,
  FS_004,
  EXEC_001,
  EXEC_002,
  EXEC_003,
  EXEC_004,
  CRED_001,
  CRED_002,
  CRED_003,
  CRED_004,
  PERM_001,
  PERM_002,
  PERM_003,
  PERM_004,
  SAND_001,
  SAND_002,
  SAND_003,
  SAND_004,
  NET_001,
  NET_002,
  NET_003,
  TIME_001,
  TIME_002,
  TIME_003,
  AUD_001,
  AUD_002,
  AUD_003,
];

export const RULES_BY_ID = new Map<string, Rule>(
  ALL_RULES.map((r) => [r.id, r]),
);

export function getRulesForAgent(agent: string): Rule[] {
  return ALL_RULES.filter((r) => r.applicableAgents.includes(agent as never));
}

export {
  FS_001,
  FS_002,
  FS_003,
  FS_004,
  EXEC_001,
  EXEC_002,
  EXEC_003,
  EXEC_004,
  CRED_001,
  CRED_002,
  CRED_003,
  CRED_004,
  PERM_001,
  PERM_002,
  PERM_003,
  PERM_004,
  SAND_001,
  SAND_002,
  SAND_003,
  SAND_004,
  NET_001,
  NET_002,
  NET_003,
  TIME_001,
  TIME_002,
  TIME_003,
  AUD_001,
  AUD_002,
  AUD_003,
};
