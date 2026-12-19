// app/actions.ts
"use server";

import { bsToAd } from "@/lib/bs-converter";
import { parseBirthDetails } from "@/lib/birth-details";
import { generateFullBirthChart } from "@/lib/jyotish-engine";

export async function generateKundaliAction(formData: FormData) {
  const { bsYear, bsMonth, bsDay, birthTime, lat, lon, zodiacType = "sidereal" } =
    parseBirthDetails(formData);

  const [hours, minutes] = birthTime.split(":").map(Number);

  // Convert BS to AD Date
  const adDate = bsToAd(bsYear, bsMonth, bsDay);

  // Nepal Standard Time is UTC+5:45. Build a UTC timestamp for the local
  // Nepal time, then subtract the offset to get true UTC.
  const utcOffsetMs = 5 * 60 * 60 * 1000 + 45 * 60 * 1000; // 5h45m
  const localTimestamp = Date.UTC(
    adDate.getUTCFullYear(),
    adDate.getUTCMonth(),
    adDate.getUTCDate(),
    hours,
    minutes,
  );
  const utcDate = new Date(localTimestamp - utcOffsetMs);

  // Compute Kundali (Sidereal or Tropical)
  const chartData = await generateFullBirthChart(utcDate, lat, lon, {
    year: bsYear,
    month: bsMonth,
    day: bsDay,
  }, zodiacType);

  if (!chartData.lagna || !chartData.panchang || !chartData.avakahada) {
    throw new Error("The birth chart response is incomplete.");
  }

  return chartData;
}
