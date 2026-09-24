import { describe, expect, it } from "vitest";
import { CO2_MAX, CO2_MIN, co2Messages, parseCo2Amount } from "./co2Offset";

const m = co2Messages("en");
const parse = (s: string) => parseCo2Amount(s, "EUR", m);

describe("parseCo2Amount", () => {
  it("accepts whole and decimal amounts within the bounds", () => {
    expect(parse("25")).toEqual({ ok: true, amount: 25 });
    expect(parse("12.5")).toEqual({ ok: true, amount: 12.5 });
    expect(parse("  7.05 ")).toEqual({ ok: true, amount: 7.05 });
    expect(parse(String(CO2_MIN))).toEqual({ ok: true, amount: CO2_MIN });
    expect(parse(String(CO2_MAX))).toEqual({ ok: true, amount: CO2_MAX });
  });

  it("accepts a comma as the decimal separator (ES/FR customers)", () => {
    expect(parse("12,50")).toEqual({ ok: true, amount: 12.5 });
  });

  it("requires a value when the option is selected", () => {
    expect(parse("")).toEqual({ ok: false, error: m.required });
    expect(parse("   ")).toEqual({ ok: false, error: m.required });
  });

  it("rejects non-numeric input, negatives, and thousands separators", () => {
    for (const bad of ["abc", "-5", "1e3", "12.5.1", "1,000", "€25", ".", "1 000"]) {
      expect(parse(bad)).toEqual({ ok: false, error: m.invalid });
    }
  });

  it("rejects more than 2 decimal places", () => {
    expect(parse("10.0055")).toEqual({ ok: false, error: m.decimals });
    expect(parse("12,505")).toEqual({ ok: false, error: m.invalid }); // ambiguous 3-digit group
  });

  it("enforces the minimum and maximum with a message naming the limit", () => {
    expect(parse("0")).toEqual({ ok: false, error: m.min("EUR") });
    expect(parse("0.99")).toEqual({ ok: false, error: m.min("EUR") });
    expect(parse("10000.01")).toEqual({ ok: false, error: m.max("EUR") });
    expect(m.min("EUR")).toContain("EUR 1");
    expect(m.max("EUR")).toContain("EUR 10,000");
  });

  it("provides translated messages", () => {
    for (const lang of ["es", "fr"] as const) {
      const t = co2Messages(lang);
      expect(t.required).not.toBe(m.required);
      expect(t.min("EUR")).toContain("EUR 1");
    }
  });
});
