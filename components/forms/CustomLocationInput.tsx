"use client";

import { useState } from "react";
import { MapPinIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";


interface CustomLocationInputProps {
  onLocationSelect: (location: { name: string; lat: number; lon: number }) => void;
  onCancel: () => void;
}

export default function CustomLocationInput({
  onLocationSelect,
  onCancel,
}: CustomLocationInputProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");
  const [activeTab, setActiveTab] = useState<"search" | "manual">("search");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Array<{ name: string; lat: number; lon: number }>>([]);

  const handleSearch = async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Using OpenStreetMap Nominatim API for geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=10&addressdetails=1`
      );
      const data = await response.json() as Array<{
        lat: string;
        lon: string;
        display_name: string;
      }>;

      const results = data
        .filter((item) => item.lat && item.lon)
        .map((item) => ({
          name: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
        }));

      setSearchResults(results);
    } catch (error) {
      console.error("Search failed:", error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleManualSubmit = () => {
    const lat = parseFloat(manualLat);
    const lon = parseFloat(manualLon);

    if (isNaN(lat) || isNaN(lon)) return;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return;

    onLocationSelect({
      name: `Custom (${lat.toFixed(4)}, ${lon.toFixed(4)})`,
      lat,
      lon,
    });
  };

  const handleResultSelect = (result: { name: string; lat: number; lon: number }) => {
    onLocationSelect(result);
  };

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="px-4 pb-0 pt-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm leading-6 font-semibold">
            Custom Location
          </CardTitle>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-8 w-8"
          >
            ✕
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-4 py-3">
        <div className="flex gap-2 border-b border-border pb-2">
          <Button
            variant={activeTab === "search" ? "default" : "ghost"}
            size="sm"
            className="flex-1"
            onClick={() => setActiveTab("search")}
          >
            <MagnifyingGlassIcon className="mr-1 h-4 w-4" />
            Search
          </Button>
          <Button
            variant={activeTab === "manual" ? "default" : "ghost"}
            size="sm"
            className="flex-1"
            onClick={() => setActiveTab("manual")}
          >
            <MapPinIcon className="mr-1 h-4 w-4" />
            Manual Entry
          </Button>
        </div>

        {activeTab === "search" && (
          <div className="space-y-3">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search for a city, address, or landmark..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearch(e.target.value);
                }}
                className="pl-9"
              />
            </div>

            {isSearching && (
              <div className="text-center text-sm text-muted-foreground py-2">
                Searching...
              </div>
            )}

            {searchResults.length > 0 && (
              <div className="max-h-60 overflow-y-auto space-y-1">
                {searchResults.map((result, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="w-full justify-start text-left px-3 py-2 text-sm"
                    onClick={() => handleResultSelect(result)}
                  >
                    <MapPinIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span className="truncate">{result.name}</span>
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "manual" && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Enter coordinates manually (decimal degrees)
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="manualLat" className="text-xs">
                  Latitude (-90 to 90)
                </Label>
                <Input
                  id="manualLat"
                  type="number"
                  step="0.0001"
                  min="-90"
                  max="90"
                  placeholder="e.g., 27.7172"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="manualLon" className="text-xs">
                  Longitude (-180 to 180)
                </Label>
                <Input
                  id="manualLon"
                  type="number"
                  step="0.0001"
                  min="-180"
                  max="180"
                  placeholder="e.g., 85.3240"
                  value={manualLon}
                  onChange={(e) => setManualLon(e.target.value)}
                />
              </div>
            </div>
            <Button className="w-full" onClick={handleManualSubmit} disabled={!manualLat || !manualLon}>
              Use These Coordinates
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}