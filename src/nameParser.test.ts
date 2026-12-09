import { describe, expect, it } from "vitest";
import { generateName } from "./nameGenerator";
import { parseName } from "./nameParser";

const norwegian = {
  role: "R", mode: "national", country: "NO", municipality: "OSL",
  placeCode: "", location: "TRYVANN", owner: "", suffix: "",
};

describe("name import", () => {
  it("returns a complete replacement, including cleared optional and geographic fields", () => {
    expect(parseName("  r-osl-Tryvann  ", "NO")).toEqual(norwegian);
    expect(parseName("C-SESTO-Södermalm-Kari", "NO")).toEqual({
      role: "C", mode: "international", country: "SE", municipality: "",
      placeCode: "STO", location: "SÖDERMALM", owner: "KARI", suffix: "",
    });
  });

  it("detects international Norwegian codes and replaces a foreign country", () => {
    expect(parseName("R-NOOSL-TRYVANN", "SE")).toEqual({ ...norwegian, mode: "international" });
  });

  it("uses the selected country for national codes and accepts unlisted foreign places", () => {
    expect(parseName("C-STO-CENTRUM", "SE")).toMatchObject({
      country: "SE", mode: "national", placeCode: "STO", municipality: "",
    });
    expect(parseName("C-ZZZ-CENTRUM", "SE")).not.toBeNull();
    expect(parseName("C-ZZZ-CENTRUM", "NO")).toBeNull();
    expect(parseName("C-2A9-CENTRUM", "SE")).not.toBeNull();
  });

  it("splits by position and preserves remaining segments in the suffix", () => {
    expect(parseName("R-OSL-GAMLE-BYEN-KARI-EXTRA", "NO")).toEqual({
      ...norwegian, location: "GAMLE", owner: "BYEN", suffix: "KARI-EXTRA",
    });
    expect(parseName("R-OSL-TRYVANN--SOLAR", "NO")).toEqual({
      ...norwegian, suffix: "SOLAR",
    });
  });

  it.each([
    "", "hello", "X-OSL-TRYVANN", "R-OSL", "R--TRYVANN", "R-OSL--OWNER",
    "R-ZZOSL-TRYVANN", "R-SE001-TRYVANN", "R-OSL-TRYVANN\nC-OSL-SENTRUM",
    "R-OSL-TRY\u2028VANN",
  ])("rejects invalid text: %j", (value) => {
    expect(parseName(value, "NO")).toBeNull();
  });

  it("normalizes Unicode and round trips through the existing generator", () => {
    const parsed = parseName("m-noosl-a\u030aSEN-kari-solar", "SE")!;
    expect(parsed.location).toBe("ÅSEN");
    expect(generateName({ ...parsed, municipality: parsed.country + parsed.municipality }).displayName)
      .toBe("M-NOOSL-ÅSEN-KARI-SOLAR");
  });

  it("imports long names for the existing byte limit behavior to handle", () => {
    const parsed = parseName("R-OSL-KJEMPELANGlOKASJON📡-KARI", "NO")!;
    const result = generateName(parsed);
    expect(result.truncated).toBe(true);
    expect(result.displayBytes).toBeLessThanOrEqual(24);
    expect(result.displayName.endsWith("-KARI")).toBe(true);
  });
});
