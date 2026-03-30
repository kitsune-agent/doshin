import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

const CLI = resolve(import.meta.dirname, "../src/index.ts");

function run(args: string): string {
  try {
    return execSync(`npx tsx ${CLI} ${args}`, {
      encoding: "utf-8",
      cwd: resolve(import.meta.dirname, ".."),
    });
  } catch (e: unknown) {
    // Return output even on non-zero exit
    const error = e as { stdout?: string; stderr?: string };
    return (error.stdout ?? "") + (error.stderr ?? "");
  }
}

describe("CLI", () => {
  it("shows version", () => {
    const output = run("--version");
    expect(output.trim()).toBe("0.1.0");
  });

  it("shows help", () => {
    const output = run("--help");
    expect(output).toContain("doshin");
    expect(output).toContain("scan");
    expect(output).toContain("agents");
    expect(output).toContain("rules");
    expect(output).toContain("explain");
  });

  it("lists agents", () => {
    const output = run("agents");
    expect(output).toContain("Claude Code");
    expect(output).toContain("Cursor");
    expect(output).toContain("Windsurf");
    expect(output).toContain("Codex");
    expect(output).toContain("Cline");
    expect(output).toContain("Aider");
    expect(output).toContain("Continue.dev");
    expect(output).toContain("OpenClaw");
  });

  it("lists rules", () => {
    const output = run("rules");
    expect(output).toContain("DOSHIN-EXEC-001");
    expect(output).toContain("DOSHIN-CRED-001");
    expect(output).toContain("DOSHIN-FS-001");
  });

  it("filters rules by agent", () => {
    const output = run("rules --agent codex");
    expect(output).toContain("DOSHIN-SAND-002");
  });

  it("explains a rule", () => {
    const output = run("explain DOSHIN-EXEC-003");
    expect(output).toContain("Permission bypass mode enabled");
    expect(output).toContain("CRITICAL");
  });

  it("scan produces output", () => {
    const output = run("scan /tmp");
    expect(output).toContain("doshin");
  });

  it("scan with JSON format produces valid JSON", () => {
    const output = run("scan /tmp --format json");
    const parsed = JSON.parse(output);
    expect(parsed.scanner).toBe("doshin");
  });

  it("scan with SARIF format produces valid SARIF", () => {
    const output = run("scan /tmp --format sarif");
    const parsed = JSON.parse(output);
    expect(parsed.version).toBe("2.1.0");
  });

  it("scan with markdown format produces markdown", () => {
    const output = run("scan /tmp --format markdown");
    expect(output).toContain("# doshin Security Scan Report");
  });
});
