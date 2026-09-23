import { describe, expect, it } from "vitest";
import {
  bedsFor,
  defaultRooms,
  isValidEmail,
  isValidPassport,
  roomsMatchTravellers,
  travellerMessages,
  validateGroupStep,
  validateTravellers,
} from "./travellerRules";

const m = travellerMessages("en");
const ok = { first_name: "Ann", last_name: "Lee", email: "ann@example.com", passport_number: "X1234567" };

describe("rooms vs travellers", () => {
  it("counts single as 1 bed and double/twin as 2", () => {
    expect(bedsFor({ single: 1, double: 2, twin: 1 })).toBe(7);
  });

  it("accepts rooms that sleep exactly the group, or one spare bed", () => {
    expect(roomsMatchTravellers({ single: 0, double: 2, twin: 0 }, 4)).toBe(true);
    expect(roomsMatchTravellers({ single: 1, double: 1, twin: 0 }, 3)).toBe(true);
    expect(roomsMatchTravellers({ single: 0, double: 2, twin: 0 }, 3)).toBe(true); // one spare bed
    expect(roomsMatchTravellers({ single: 0, double: 1, twin: 1 }, 4)).toBe(true);
  });

  it("rejects no rooms, too few beds, and too many beds", () => {
    expect(roomsMatchTravellers({ single: 0, double: 0, twin: 0 }, 4)).toBe(false);
    expect(roomsMatchTravellers({ single: 1, double: 0, twin: 0 }, 4)).toBe(false);
    expect(roomsMatchTravellers({ single: 0, double: 5, twin: 0 }, 4)).toBe(false);
    expect(roomsMatchTravellers({ single: 0, double: 2, twin: 0 }, 2)).toBe(false);
  });

  it("defaultRooms always matches the group", () => {
    for (let pax = 1; pax <= 20; pax++) {
      expect(roomsMatchTravellers(defaultRooms(pax), pax)).toBe(true);
      expect(bedsFor(defaultRooms(pax))).toBe(pax);
    }
  });
});

describe("validateGroupStep", () => {
  const base = { startDate: "2027-04-03", numPax: 4, minPax: 2, maxPax: 14, rooms: { single: 0, double: 2, twin: 0 } };

  it("passes a consistent selection", () => {
    expect(validateGroupStep(base, m)).toEqual({});
  });

  it("flags a missing date, out-of-range group and mismatched rooms with clear messages", () => {
    expect(validateGroupStep({ ...base, startDate: "" }, m).date).toMatch(/start date/i);
    expect(validateGroupStep({ ...base, numPax: 20 }, m).pax).toMatch(/between 2 and 14/);
    expect(validateGroupStep({ ...base, rooms: { single: 0, double: 0, twin: 0 } }, m).rooms).toMatch(/Choose rooms for your 4 travellers/);
    expect(validateGroupStep({ ...base, rooms: { single: 1, double: 0, twin: 0 } }, m).rooms).toMatch(/sleep 1, but there are 4 travellers/);
    expect(validateGroupStep({ ...base, rooms: { single: 0, double: 5, twin: 0 } }, m).rooms).toMatch(/sleep 10, but there are only 4/);
  });
});

describe("validateTravellers", () => {
  it("accepts complete travellers (later travellers may omit email)", () => {
    expect(validateTravellers([ok, { first_name: "Bo", last_name: "Kim", passport_number: "ab 12345" }], m)).toEqual({});
  });

  it("requires first name, last name and passport for everyone", () => {
    const errs = validateTravellers([ok, { first_name: " ", last_name: "", passport_number: "" }], m);
    expect(Object.keys(errs).sort()).toEqual(["t1.first_name", "t1.last_name", "t1.passport_number"]);
    expect(errs["t1.passport_number"]).toMatch(/required for every traveller/);
  });

  it("requires a valid email for the lead traveller only", () => {
    expect(validateTravellers([{ ...ok, email: "" }], m)["t0.email"]).toMatch(/lead traveller/);
    expect(validateTravellers([{ ...ok, email: "l" }], m)["t0.email"]).toMatch(/valid email/);
    // optional for others, but must be valid when present (backend rejects a malformed EmailStr with a 422)
    expect(validateTravellers([ok, { ...ok, email: "" }], m)).toEqual({});
    expect(validateTravellers([ok, { ...ok, email: "nope" }], m)["t1.email"]).toMatch(/valid email/);
  });

  it("rejects malformed passports", () => {
    expect(isValidPassport("AB1")).toBe(false);
    expect(isValidPassport("12345678901234567890X")).toBe(false);
    expect(isValidPassport("!!!!!!")).toBe(false);
    expect(isValidPassport("AB-123 456")).toBe(true);
    expect(isValidEmail("a@b")).toBe(false);
    expect(isValidEmail("a@b.co")).toBe(true);
  });

  it("orders errors by traveller then field, so the first one is the first thing to fix", () => {
    const errs = validateTravellers([{ first_name: "", last_name: "", email: "", passport_number: "" }], m);
    expect(Object.keys(errs)).toEqual(["t0.first_name", "t0.last_name", "t0.email", "t0.passport_number"]);
  });
});

describe("translations", () => {
  it("es and fr provide every message", () => {
    for (const lang of ["es", "fr"] as const) {
      const t = travellerMessages(lang);
      expect(t.passportRequired).not.toBe(m.passportRequired);
      expect(t.summary(2)).not.toBe(m.summary(2));
      expect(t.roomsShort(1, 4)).toContain("4");
    }
  });
});
