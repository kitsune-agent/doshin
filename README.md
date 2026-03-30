# doshin (同心)

Universal AI agent configuration security scanner. Deterministic, AI-free, zero false positives.

74 CVEs from AI-generated code were reported in the Georgia Tech Vibe Security Radar (March 2026). Enterprise tools exist from Snyk, Cisco, and Palo Alto — but individual developers have no simple CLI to answer: **"Is my AI coding agent configured securely?"**

doshin scans configuration files for Claude Code, Cursor, Windsurf, Codex CLI, Cline, Aider, Continue.dev, and OpenClaw. It finds misconfigurations that create real security risks: overly broad file access, unrestricted shell execution, exposed API keys, missing sandboxing, excessive tool permissions, and more.

## Install

```sh
npm install -g doshin
```

## Quick Start

```sh
# Scan current directory
doshin scan .

# Scan home directory for all agent configs
doshin scan ~

# Scan specific agent
doshin scan . --agent claude-code

# JSON output for CI
doshin scan . --format json

# CI mode — exit non-zero on critical/high findings
doshin scan . --ci --fail-on high
```

## Commands

### scan

Scan a directory for agent configuration security issues.

```sh
doshin scan [directory] [options]
```

| Option | Description |
|---|---|
| `-a, --agent <agents>` | Comma-separated agent filter (e.g., `claude-code,cursor`) |
| `-s, --severity <severities>` | Filter by severity (e.g., `critical,high`) |
| `-f, --format <format>` | Output format: `text`, `json`, `sarif`, `markdown` |
| `--ci` | CI mode: exit non-zero on findings above threshold |
| `--fail-on <severity>` | Exit non-zero at this severity or above |
| `--fix` | Show fix suggestions for each finding |

### agents

List all supported agents and their config file patterns.

```sh
doshin agents
```

### rules

List all security rules, optionally filtered by agent.

```sh
doshin rules
doshin rules --agent claude-code
```

### explain

Get detailed information about a specific rule.

```sh
doshin explain DOSHIN-EXEC-003
```

## Supported Agents

| Agent | Config Files |
|---|---|
| **Claude Code** | `.claude/settings.json`, `.claude/settings.local.json`, `.claude.json`, `CLAUDE.md` |
| **Cursor** | `.cursorrules`, `.cursor/settings.json`, `.cursor/rules/*.mdc` |
| **Windsurf** | `.windsurfrules`, `.windsurf/settings.json`, `.windsurf/cascade.json` |
| **Codex CLI** | `.codex/config.json`, `.codex/settings.json`, `codex.json` |
| **Cline** | `.vscode/settings.json`, `.cline/settings.json`, `cline.json` |
| **Aider** | `.aider.conf.yml`, `.aider.conf.yaml`, `.aider/settings.json` |
| **Continue.dev** | `.continue/config.json`, `.continue/config.yaml`, `.continuerc.json` |
| **OpenClaw** | `openclaw.json`, `.openclaw/config.json`, `.openclaw/settings.json` |

## Security Rules

29 rules across 8 categories. Every finding has a specific fix suggestion and CWE mapping where applicable.

### FILESYSTEM

| ID | Severity | Title |
|---|---|---|
| DOSHIN-FS-001 | Critical | Unrestricted file system access |
| DOSHIN-FS-002 | High | Access to sensitive directories not blocked |
| DOSHIN-FS-003 | Medium | No .gitignore-aware filtering |
| DOSHIN-FS-004 | Critical | Write access to system directories |

### EXECUTION

| ID | Severity | Title |
|---|---|---|
| DOSHIN-EXEC-001 | Critical | Unrestricted shell command execution |
| DOSHIN-EXEC-002 | High | No command allowlist/blocklist configured |
| DOSHIN-EXEC-003 | Critical | Permission bypass mode enabled |
| DOSHIN-EXEC-004 | High | Agent can modify its own config files |

### CREDENTIALS

| ID | Severity | Title |
|---|---|---|
| DOSHIN-CRED-001 | Critical | API key found in configuration file |
| DOSHIN-CRED-002 | Critical | Tokens/secrets in plaintext config |
| DOSHIN-CRED-003 | High | Config files with overly permissive file permissions |
| DOSHIN-CRED-004 | Info | No credential rotation policy |

### PERMISSIONS

| ID | Severity | Title |
|---|---|---|
| DOSHIN-PERM-001 | High | All tools/capabilities enabled with no restrictions |
| DOSHIN-PERM-002 | Critical | Auto-approval enabled for dangerous operations |
| DOSHIN-PERM-003 | Medium | No human-in-the-loop for external actions |
| DOSHIN-PERM-004 | High | Agent can install packages without review |

### SANDBOX

| ID | Severity | Title |
|---|---|---|
| DOSHIN-SAND-001 | High | No sandboxing configured |
| DOSHIN-SAND-002 | Medium | Docker/container sandbox with host mounts |
| DOSHIN-SAND-003 | Medium | Network access not restricted in sandbox |
| DOSHIN-SAND-004 | Critical | Sandbox escape vectors present |

### NETWORK

| ID | Severity | Title |
|---|---|---|
| DOSHIN-NET-001 | Medium | Unrestricted outbound network access |
| DOSHIN-NET-002 | Medium | No domain allowlist for API calls |
| DOSHIN-NET-003 | High | Agent can make requests to internal/private networks |

### TIMEOUT

| ID | Severity | Title |
|---|---|---|
| DOSHIN-TIME-001 | Medium | No operation timeout configured |
| DOSHIN-TIME-002 | Low | No session timeout |
| DOSHIN-TIME-003 | Low | No token/cost limit configured |

### AUDIT

| ID | Severity | Title |
|---|---|---|
| DOSHIN-AUD-001 | Medium | No audit logging enabled |
| DOSHIN-AUD-002 | Medium | Agent actions not recorded |
| DOSHIN-AUD-003 | High | No diff review before applying changes |

## Output Formats

### Text (default)

Color-coded terminal output with severity labels, fix suggestions, and CWE mappings.

```
doshin — Agent Configuration Security Scanner

Scanning: /path/to/project
Agents found: Claude Code, Cursor

  CRITICAL  DOSHIN-EXEC-003  Permission bypass mode enabled
  → dangerouslySkipPermissions is enabled in settings
  → Fix: Remove dangerouslySkipPermissions or set it to false
  → CWE-732

Summary: 1 critical | 1 agents scanned | 1 findings | 3ms
```

### JSON

Machine-readable output for CI/CD pipelines.

```sh
doshin scan . --format json
```

### SARIF

Standard format for [GitHub Code Scanning](https://docs.github.com/en/code-security/code-scanning) integration.

```sh
doshin scan . --format sarif > results.sarif
```

### Markdown

For PR comments or documentation.

```sh
doshin scan . --format markdown > report.md
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Scan agent configs
  run: |
    npx doshin scan . --ci --fail-on high --format sarif > doshin.sarif

- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: doshin.sarif
```

## Design Decisions

1. **Deterministic** — no AI, no heuristics that change between runs
2. **Zero false positives over completeness** — only flags things that are definitely misconfigured
3. **Actionable** — every finding has a specific fix suggestion
4. **CWE-mapped** — connects to standard vulnerability taxonomy where applicable
5. **Agent-agnostic rules + agent-specific detection** — rules are universal security principles, detection adapts per agent
6. **Fast** — scans in under 100ms typically
7. **Zero runtime deps** — only commander for CLI parsing

## Development

```sh
git clone https://github.com/kitsune-agent/doshin.git
cd doshin
npm install
npm test
npm run build
```

## License

MIT
