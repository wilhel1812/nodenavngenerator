import { municipalities } from "./municipalities";
import { normalizeSegment } from "./nameGenerator";
import reference from "./unlocode.json";
import { isValidPlaceCode } from "./placeCodes";
import { roles } from "./roles";

export type NamingMode = "national" | "international";

export type ParsedName = {
  role: string;
  mode: NamingMode;
  country: string;
  municipality: string;
  placeCode: string;
  location: string;
  owner: string;
  suffix: string;
};

export function parseName(value: string, selectedCountry: string): ParsedName | null {
  const trimmed = value.trim();
  if (!trimmed || /[\r\n\u2028\u2029]/u.test(trimmed)) return null;

  const [role, area, location, owner = "", ...suffix] = trimmed
    .split("-")
    .map(normalizeSegment);
  if (!roles.some(({ code }) => code === role) || !area || !location) return null;

  const international = area.length === 5;
  const country = international ? area.slice(0, 2) : selectedCountry;
  const code = international ? area.slice(2) : area;
  if (!reference.countries.includes(country) || !isValidPlaceCode(code)) return null;
  if (country === "NO" && !municipalities.some((item) => item.code === code)) return null;

  return {
    role,
    mode: international ? "international" : "national",
    country,
    municipality: country === "NO" ? code : "",
    placeCode: country === "NO" ? "" : code,
    location,
    owner,
    suffix: normalizeSegment(suffix.join("-")),
  };
}
