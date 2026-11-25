// scripts/verify-action.ts
import { parseBirthDetails } from "../lib/birth-details";
import { bsToAd } from "../lib/bs-converter";

function fd(entries: Record<string, string>) {
  const form = new FormData();
  for (const [k, v] of Object.entries(entries)) form.set(k, v);
  return form;
}

const city = "27.7172,85.324"; // Kathmandu

const cases: Array<[string, Record<string, string>]> = [
  ["missing date fields entirely", { birthTime: "21:23", city }],
  ["bsMonth = 0 (the reported bug)", { bsYear: "2059", bsMonth: "0", bsDay: "1", birthTime: "21:23", city }],
  ["bsMonth = 13", { bsYear: "2059", bsMonth: "13", bsDay: "1", birthTime: "21:23", city }],
  ["bsMonth = ''", { bsYear: "2059", bsMonth: "", bsDay: "1", birthTime: "21:23", city }],
  ["bsYear = 0", { bsYear: "0", bsMonth: "4", bsDay: "1", birthTime: "21:23", city }],
  ["bsYear = 2095 (beyond calendar data)", { bsYear: "2095", bsMonth: "4", bsDay: "1", birthTime: "21:23", city }],
  ["bsDay = 99", { bsYear: "2059", bsMonth: "4", bsDay: "99", birthTime: "21:23", city }],
  ["bsDay = 32 in a 30-day month", { bsYear: "2059", bsMonth: "1", bsDay: "32", birthTime: "21:23", city }],
  ["empty city", { bsYear: "2059", bsMonth: "4", bsDay: "1", birthTime: "21:23", city: "" }],
  ["bad time format", { bsYear: "2059", bsMonth: "4", bsDay: "1", birthTime: "9:23", city }],
  ["hour out of range", { bsYear: "2059", bsMonth: "4", bsDay: "1", birthTime: "25:23", city }],
  ["VALID: 2059/04/01 21:23", { bsYear: "2059", bsMonth: "4", bsDay: "1", birthTime: "21:23", city }],
  ["VALID: 2081/01/15 06:05", { bsYear: "2081", bsMonth: "1", bsDay: "15", birthTime: "06:05", city }],
  ["VALID: 2045/09/30 12:00", { bsYear: "2045", bsMonth: "9", bsDay: "30", birthTime: "12:00", city }],
];

for (const [label, entries] of cases) {
  try {
    const parsed = parseBirthDetails(fd(entries));
    const ad = bsToAd(parsed.bsYear, parsed.bsMonth, parsed.bsDay);
    console.log(
      `PASS  ${label} -> ${parsed.bsYear}/${parsed.bsMonth}/${parsed.bsDay} ${parsed.birthTime} => AD ${ad.toISOString().slice(0, 10)}`,
    );
  } catch (error) {
    console.log(`THROW ${label} -> ${(error as Error).message}`);
  }
}
