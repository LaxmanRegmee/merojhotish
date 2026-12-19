// lib/birth-details.ts
// Parsing and validation of raw birth-detail form input. Kept free of any
// browser/wasm dependency so it can be unit tested in isolation.

import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  getMaxBSDay,
  isValidBSYear,
} from "@/lib/bs-converter";

export interface BirthDetails {
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  birthTime: string;
  lat: number;
  lon: number;
  zodiacType: "sidereal" | "tropical";
}

/**
 * `Number(null)` is 0, which would silently pass integer checks and reach the
 * calendar converter as an out-of-range value. Treat missing/blank fields as
 * NaN so they fail validation instead.
 */
function parseNumericField(formData: FormData, name: string): number {
  const raw = formData.get(name);
  if (typeof raw !== "string") return Number.NaN;
  const trimmed = raw.trim();
  if (trimmed === "") return Number.NaN;
  return Number(trimmed);
}

export function parseBirthDetails(formData: FormData): BirthDetails {
  const bsYear = parseNumericField(formData, "bsYear");
  const bsMonth = parseNumericField(formData, "bsMonth");
  const bsDay = parseNumericField(formData, "bsDay");
  const birthTime = String(formData.get("birthTime") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const zodiacType = (String(formData.get("zodiacType") ?? "sidereal").trim() as
    | "sidereal"
    | "tropical");

  if (!isValidBSYear(bsYear)) {
    throw new Error(
      `Bikram Sambat year must be between ${BS_MIN_YEAR} and ${BS_MAX_YEAR}.`,
    );
  }

  if (
    !Number.isInteger(bsMonth) ||
    bsMonth < 1 ||
    bsMonth > 12 ||
    !Number.isInteger(bsDay) ||
    bsDay < 1 ||
    bsDay > getMaxBSDay(bsYear, bsMonth) ||
    !/^\d{2}:\d{2}$/.test(birthTime)
  ) {
    throw new Error("Please enter a valid birth date, time, and birthplace.");
  }

  const [lat, lon] = city.split(",").map((part) => parseFloat(part.trim()));

  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    throw new Error("Please enter a valid birth date, time, and birthplace.");
  }

  const [hours, minutes] = birthTime.split(":").map(Number);

  if (
    !Number.isInteger(hours) ||
    hours < 0 ||
    hours > 23 ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 59
  ) {
    throw new Error(
      "Please enter a valid birth time (hour 00-23, minute 00-59).",
    );
  }

  return { bsYear, bsMonth, bsDay, birthTime, lat, lon, zodiacType };
}
