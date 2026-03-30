import { describe, it, expect } from "vitest";
import {
  parseConfigFile,
  looksLikeSecret,
  isSecretKeyName,
  findSecretsInObject,
} from "../../src/utils/config-parser.js";
import { resolve } from "node:path";

const FIXTURES = resolve(import.meta.dirname, "../fixtures");

describe("parseConfigFile", () => {
  it("parses JSON config files", () => {
    const config = parseConfigFile(
      resolve(FIXTURES, "claude-code/insecure-settings.json"),
      "claude-code",
    );
    expect(config).not.toBeNull();
    expect(config!.format).toBe("json");
    expect(config!.agent).toBe("claude-code");
    expect(typeof config!.raw).toBe("object");
  });

  it("parses YAML config files", () => {
    const config = parseConfigFile(
      resolve(FIXTURES, "aider/insecure-config.yml"),
      "aider",
    );
    expect(config).not.toBeNull();
    expect(config!.format).toBe("yaml");
    expect(typeof config!.raw).toBe("object");
  });

  it("parses markdown files as text", () => {
    const config = parseConfigFile(
      resolve(FIXTURES, "claude-code/insecure-claude.md"),
      "claude-code",
    );
    expect(config).not.toBeNull();
    expect(config!.format).toBe("markdown");
    expect(typeof config!.raw).toBe("string");
  });

  it("returns null for nonexistent files", () => {
    const config = parseConfigFile("/nonexistent/file.json", "claude-code");
    expect(config).toBeNull();
  });
});

describe("looksLikeSecret", () => {
  it("detects OpenAI-style keys", () => {
    expect(looksLikeSecret("sk-1234567890abcdefghijklmnopqrstuvwxyz")).toBe(true);
  });

  it("detects Anthropic-style keys", () => {
    expect(
      looksLikeSecret("sk-ant-api03-abcdefghijklmnopqrstuvwxyz1234567890"),
    ).toBe(true);
  });

  it("detects GitHub PATs", () => {
    expect(
      looksLikeSecret("ghp_abcdefghijklmnopqrstuvwxyz1234567890"),
    ).toBe(true);
  });

  it("does not flag normal strings", () => {
    expect(looksLikeSecret("hello world")).toBe(false);
    expect(looksLikeSecret("npm test")).toBe(false);
    expect(looksLikeSecret("short")).toBe(false);
  });
});

describe("isSecretKeyName", () => {
  it("detects common secret key names", () => {
    expect(isSecretKeyName("api_key")).toBe(true);
    expect(isSecretKeyName("apiKey")).toBe(true);
    expect(isSecretKeyName("API_KEY")).toBe(true);
    expect(isSecretKeyName("secret_key")).toBe(true);
    expect(isSecretKeyName("access_token")).toBe(true);
    expect(isSecretKeyName("password")).toBe(true);
  });

  it("does not flag normal key names", () => {
    expect(isSecretKeyName("name")).toBe(false);
    expect(isSecretKeyName("version")).toBe(false);
    expect(isSecretKeyName("autoRun")).toBe(false);
  });
});

describe("findSecretsInObject", () => {
  it("finds secrets by key name", () => {
    const obj = {
      name: "test",
      apiKey: "some-value-here",
      nested: {
        password: "secret123",
      },
    };
    const secrets = findSecretsInObject(obj);
    expect(secrets.length).toBe(2);
    expect(secrets.some((s) => s.key === "apiKey")).toBe(true);
    expect(secrets.some((s) => s.key === "password")).toBe(true);
  });

  it("finds secrets by value pattern", () => {
    const obj = {
      model: "gpt-4",
      key: "sk-1234567890abcdefghijklmnopqrstuvwxyz",
    };
    const secrets = findSecretsInObject(obj);
    expect(secrets.length).toBeGreaterThanOrEqual(1);
  });

  it("returns empty for clean objects", () => {
    const obj = {
      name: "test",
      version: "1.0.0",
      autoRun: false,
    };
    const secrets = findSecretsInObject(obj);
    expect(secrets).toHaveLength(0);
  });
});
