// components/KundaliForm.tsx
"use client";

import { useState } from "react";
import { CircleNotchIcon, ClockIcon, MapPinIcon, GlobeIcon } from "@phosphor-icons/react";
import { MAJOR_NEPALI_CITIES, getMaxBSDay } from "@/lib/bs-converter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { NepaliDatePicker } from "@/components/forms/date-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CustomLocationInput from "@/components/forms/CustomLocationInput";

interface FormProps {
  onSubmit: (formData: FormData) => void;
  loading: boolean;
  initialForm?: {
    bsYear: number;
    bsMonth: number;
    bsDay: number;
    birthTime: string;
    city: string;
    zodiacType?: "sidereal" | "tropical";
  };
}

export default function KundaliForm({
  onSubmit,
  loading,
  initialForm,
}: FormProps) {
  const [birthDate, setBirthDate] = useState(() => {
    if (initialForm) {
      return { year: initialForm.bsYear, month: initialForm.bsMonth, day: initialForm.bsDay };
    }
    return { year: 2059, month: 4, day: 1 };
  });
  const [birthTime, setBirthTime] = useState(() => initialForm?.birthTime ?? "21:23");
  const [city, setCity] = useState(() => initialForm?.city ?? "");
  const [showCustomLocation, setShowCustomLocation] = useState(false);
  const [zodiacType, setZodiacType] = useState<"sidereal" | "tropical">(
    initialForm?.zodiacType ?? "sidereal"
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(new FormData(e.currentTarget as HTMLFormElement));
      }}
      className="flex flex-col pt-8 md:pt-16 gap-6"
    >
      <Card className="mx-auto w-full max-w-89 md:max-w-96.75 overflow-visible rounded-xl border border-border">
        <CardHeader className=" px-4 pb-0 pt-4 flex h-auto w-full flex-col">
          <CardTitle className="w-full text-sm leading-6 font-semibold">
            Birth Details
          </CardTitle>
          <p className="text-sm leading-5 text-muted-foreground">
            Enter your birth details below to find out your birth chart.
          </p>
        </CardHeader>

        <CardContent className="flex flex-col gap-3 px-4 py-3">
          <div className="flex h-15 flex-col gap-2">
            <Label htmlFor="bsDate">Date of birth</Label>
            <NepaliDatePicker
              id="bsDate"
              {...birthDate}
              maxDay={getMaxBSDay(birthDate.year, birthDate.month) || 30}
              onChange={setBirthDate}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="city">
              Where were you born?
            </Label>
            <Select name="city" value={city} onValueChange={setCity}>
              <SelectTrigger id="city" className="h-8 rounded-lg px-2.5">
                <SelectValue
                  placeholder="Choose a district or add custom location"
                />
              </SelectTrigger>
              <SelectContent>
                <div className="px-2 py-1 text-xs font-medium text-muted-foreground uppercase">
                  Nepal
                </div>
                {MAJOR_NEPALI_CITIES.map((city) => (
                  <SelectItem key={city.name} value={`${city.lat},${city.lon}`}>
                    <span className="flex items-center gap-2">
                      <MapPinIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      {city.name}
                    </span>
                  </SelectItem>
                ))}
                <div className="my-1 border-t border-border" />
                <SelectItem
                  value="__custom__"
                  onSelect={() => {
                    setShowCustomLocation(true);
                    setCity("");
                  }}
                >
                  <span className="flex items-center gap-2 text-primary">
                    <GlobeIcon className="h-3.5 w-3.5" />
                    Add Custom Location (Worldwide)
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs leading-5 text-muted-foreground">
              Select a district or add a custom location anywhere in the world
            </p>

            {showCustomLocation && (
              <CustomLocationInput
                onLocationSelect={(location) => {
                  setCity(`${location.lat},${location.lon}`);
                  setShowCustomLocation(false);
                }}
                onCancel={() => setShowCustomLocation(false)}
              />
            )}
          </div>

          <div className="flex h-15 flex-col gap-2">
            <Label htmlFor="birthTime">
              Remember the time?
            </Label>
            <TimePicker
              value={birthTime}
              onChange={setBirthTime}
            />
            <input type="hidden" name="birthTime" value={birthTime} />
          </div>

          <div className="flex h-15 flex-col gap-2">
            <Label htmlFor="zodiacType">
              Zodiac System
            </Label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="zodiacType"
                  value="sidereal"
                  checked={zodiacType === "sidereal"}
                  onChange={() => setZodiacType("sidereal")}
                  className="h-4 w-4 appearance-none border border-border rounded-full checked:bg-primary checked:border-primary focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <span className="text-sm">
                  Sidereal (Vedic)
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="zodiacType"
                  value="tropical"
                  checked={zodiacType === "tropical"}
                  onChange={() => setZodiacType("tropical")}
                  className="h-4 w-4 appearance-none border border-border rounded-full checked:bg-primary checked:border-primary focus-visible:ring-2 focus-visible:ring-ring/50"
                />
                <span className="text-sm">
                  Tropical (Western)
                </span>
              </label>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Sidereal uses Lahiri ayanamsha (Vedic). Tropical is fixed to seasons (Western).
            </p>
            <input type="hidden" name="zodiacType" value={zodiacType} />
          </div>
        </CardContent>

        <div className="flex h-16 flex-col justify-center gap-3 rounded-b-xl border-t border-t-border bg-muted/60 px-4 py-4">
          <Button
            type="submit"
            disabled={loading || !birthDate.day || !city}
            className="h-8 w-full rounded-lg bg-primary text-xs font-medium text-primary-foreground"
          >
            {loading ? (
              <>
                <CircleNotchIcon
                  className="animate-spin"
                  size={14}
                  aria-hidden="true"
                />
                Creating chart...
              </>
            ) : (
              "Continue"
            )}
          </Button>
        </div>
      </Card>
    </form>
  );
}

function TimePicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [hourValue, minuteValue] = value.split(":").map(Number);
  const meridiem = hourValue >= 12 ? "PM" : "AM";
  const displayHour = hourValue % 12 || 12;
  const hours = Array.from({ length: 12 }, (_, index) => index + 1);
  const minutes = Array.from({ length: 60 }, (_, index) => index);

  function updateTime(hour: number, minute: number, nextMeridiem = meridiem) {
    const normalizedHour = nextMeridiem === "PM" ? (hour % 12) + 12 : hour % 12;
    onChange(
      `${String(normalizedHour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    );
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id="birthTime"
          type="button"
          variant="outline"
          className="ui-picker-trigger h-8 w-full justify-between rounded-lg px-2.5 text-left text-sm font-normal"
        >
          {displayHour}:{String(minuteValue).padStart(2, "0")} {meridiem}
          <ClockIcon aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-32.75 p-2">
        <div className="flex h-49 w-28.75">
          <div className="flex max-h-49 flex-col gap-0 overflow-y-auto scrollbar-thin">
            {hours.map((hour) => (
              <button
                key={hour}
                type="button"
                onClick={() => updateTime(hour, minuteValue)}
                className="ui-picker-option flex size-7 items-center justify-center rounded-full text-sm"
                data-selected={hour === displayHour}
              >
                {String(hour).padStart(2, "0")}
              </button>
            ))}
          </div>

          <div className="ml-2 flex max-h-49 flex-col gap-0 overflow-y-auto scrollbar-thin">
            {minutes.map((minute) => (
              <button
                key={minute}
                type="button"
                onClick={() => updateTime(displayHour, minute)}
                className="ui-picker-option flex size-7 items-center justify-center rounded-full text-sm"
                data-selected={minute === minuteValue}
              >
                {String(minute).padStart(2, "0")}
              </button>
            ))}
          </div>

          <div className="ml-5.75 flex flex-col justify-center gap-0">
            {(["AM", "PM"] as const).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => updateTime(displayHour, minuteValue, period)}
                className="ui-picker-option flex size-7 items-center justify-center rounded-full text-sm"
                data-selected={period === meridiem}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
