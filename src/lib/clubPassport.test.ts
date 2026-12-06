import { describe, expect, it } from "vitest";
import {
  CLUB_JOIN_HREF,
  classifyClubSubmitError,
  isPassportLink,
  passportSafeHref,
} from "./clubPassport";
import { resolveLegacyRedirect } from "./redirects";

// Client feedback 02/12 §1.3: the Passport comes with the Club membership; no
// link may lead to a separate passport page / form.
describe("passport links resolve to the Club membership form", () => {
  it("detects old and internal passport links", () => {
    for (const href of [
      "https://artchitectourstravel.com/passport-artchitectours/",
      "http://www.artchitectourstravel.com/passport-artchitectours",
      "/contact#passport",
      "/passport",
      "/es/pasaporte-artchitectours/",
      "https://att-french.vercel.app/passeport",
    ]) {
      expect(isPassportLink(href), href).toBe(true);
      expect(passportSafeHref(href)).toBe(CLUB_JOIN_HREF);
    }
  });

  it("leaves the Club page and unrelated links alone", () => {
    for (const href of [
      "/club#passport",
      "/club",
      "#passport",
      "#join",
      "/contact#newsletter",
      "/about#csr",
      "",
    ]) {
      expect(isPassportLink(href), href).toBe(false);
    }
    expect(passportSafeHref("/club#privileges")).toBe("/club#privileges");
    expect(passportSafeHref("/contact#passport", "#join")).toBe("#join");
  });

  it("301s old and guessable passport paths to /club#join", () => {
    for (const path of [
      "/passport-artchitectours/",
      "/passport",
      "/Passport/",
      "/pasaporte-artchitectours",
      "/passeport",
    ]) {
      expect(resolveLegacyRedirect(path), path).toEqual({ status: 301, location: CLUB_JOIN_HREF });
    }
    expect(resolveLegacyRedirect("/club")).toBeNull();
  });
});

describe("Club application errors", () => {
  it("recognises the 409 club_already_registered contract in every shape", () => {
    const patched = Object.assign(
      new Error("This email address is already registered for the Architecture Trips Club."),
      {
        status: 409,
        code: "club_already_registered",
      },
    );
    expect(classifyClubSubmitError(patched)).toBe("already_registered");
    expect(classifyClubSubmitError({ status: 409 })).toBe("already_registered");
    expect(classifyClubSubmitError({ detail: { code: "club_already_registered" } })).toBe(
      "already_registered",
    );
    expect(
      classifyClubSubmitError(
        new Error("This email address is already registered for the Architecture Trips Club."),
      ),
    ).toBe("already_registered");
  });

  it("treats every other failure as an error (never a success)", () => {
    expect(classifyClubSubmitError(new Error("[object Object]"))).toBe("error");
    expect(classifyClubSubmitError(new Error("Request failed with status 500"))).toBe("error");
    expect(classifyClubSubmitError(Object.assign(new Error("x"), { status: 500 }))).toBe("error");
    expect(classifyClubSubmitError(new TypeError("Failed to fetch"))).toBe("error");
    expect(classifyClubSubmitError(undefined)).toBe("error");
  });
});
