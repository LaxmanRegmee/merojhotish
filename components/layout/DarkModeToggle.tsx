"use client";

import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

const STORAGE_KEY = "color-scheme";
const LEGACY_KEY = "darkMode";

type Scheme = "light" | "dark" | "system";

function readStored(): Scheme {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "light" || v === "dark") return v;
    if (v === "system") return "system";
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy !== null) return legacy === "true" ? "dark" : "light";
  } catch {
    /* ignore */
  }
  return "system";
}

function systemIsDark() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  );
}

function resolveDark(stored: Scheme) {
  if (stored === "dark") return true;
  if (stored === "light") return false;
  return systemIsDark();
}

function apply(stored: Scheme) {
  const dark = resolveDark(stored);
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", stored === "system" ? "light dark" : stored);
  if (dark) document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");
  try {
    if (stored === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, stored);
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* ignore */
  }
}

export default function DarkModeToggle() {
  const [_stored, setStored] = useState<Scheme>("system"); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const initial = readStored();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStored(initial);
    setDarkMode(resolveDark(initial));
    apply(initial);

    const onChange = () => {
      // system preference changed: re-resolve if following system
      setStored((prev) => {
        if (prev === "system") {
          setDarkMode(systemIsDark());
        }
        return prev;
      });
    };
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    mql.addEventListener("change", onChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === LEGACY_KEY) {
        const next = readStored();
        setStored(next);
        setDarkMode(resolveDark(next));
        apply(next);
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      mql.removeEventListener("change", onChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const handleToggle = () => {
    // target = opposite of currently rendered scheme
    const targetDark = !darkMode;
    const systemDark = systemIsDark();
    // if target matches system preference, revert to system (remove override)
    const newStored: Scheme =
      targetDark === systemDark ? "system" : targetDark ? "dark" : "light";
    setStored(newStored);
    const resolved = resolveDark(newStored);
    setDarkMode(resolved);
    apply(newStored);
  };

  return (
    <div className="flex items-center gap-3">
      <Label>Light</Label>
      <Switch
        checked={darkMode}
        onCheckedChange={handleToggle}
        aria-label="Toggle dark mode"
      />
      <Label>Dark</Label>
    </div>
  );
}