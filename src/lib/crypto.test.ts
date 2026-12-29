import { describe, expect, it } from "vitest";
import { createPublicCode, createToken, hashToken } from "@/lib/crypto";

describe("credenciais", () => {
  it("gera tokens aleatórios em URL-safe base64", () => {
    const first = createToken();
    const second = createToken();
    expect(first).not.toBe(second);
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("persiste somente hashes determinísticos dos tokens", () => {
    const token = createToken();
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(token);
    expect(hashToken(token)).toHaveLength(64);
  });

  it("gera código público legível sem caracteres ambíguos", () => {
    const code = createPublicCode();
    expect(code).toHaveLength(6);
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]+$/);
  });
});
