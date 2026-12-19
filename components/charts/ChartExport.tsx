"use client";

import { useState } from "react";
import { DownloadIcon, ImageIcon, FileTextIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface ChartExportProps {
  chartElement: HTMLElement | null;
  fileName?: string;
}

export default function ChartExport({
  chartElement,
  fileName = "kundali-chart",
}: ChartExportProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<"png" | "svg">("png");

  const exportAsImage = async (format: "png" | "svg") => {
    if (!chartElement) return;

    setIsExporting(true);

    try {
      // Use html2canvas for PNG export
      if (format === "png") {
        const html2canvas = (await import("html2canvas")).default;
        const canvas = await html2canvas(chartElement, {
          // @ts-expect-error - scale option exists in newer html2canvas versions
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: null,
        });

        const link = document.createElement("a");
        link.download = `${fileName}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      } else {
        // SVG export - clone the SVG element
        const svg = chartElement.querySelector("svg");
        if (!svg) {
          throw new Error("No SVG element found in chart");
        }

        const svgClone = svg.cloneNode(true) as SVGSVGElement;
        svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

        // Add width/height if not present
        if (!svgClone.hasAttribute("width")) {
          svgClone.setAttribute("width", svgClone.getAttribute("viewBox")?.split(" ")[2] || "400");
        }
        if (!svgClone.hasAttribute("height")) {
          svgClone.setAttribute("height", svgClone.getAttribute("viewBox")?.split(" ")[3] || "400");
        }

        const svgData = new XMLSerializer().serializeToString(svgClone);
        const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.download = `${fileName}.svg`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export chart. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="px-4 pb-0 pt-4">
        <CardTitle className="text-sm leading-6 font-semibold">
          Export Chart
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <Label className="text-xs font-medium">Format</Label>
          <div className="flex gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="exportFormat"
                value="png"
                checked={exportFormat === "png"}
                onChange={() => setExportFormat("png")}
                className="h-4 w-4 appearance-none border border-border rounded-full checked:bg-primary checked:border-primary focus-visible:ring-2 focus-visible:ring-ring/50"
              />
              <span className="text-sm">
                <ImageIcon className="h-3.5 w-3.5 mr-1" />
                PNG
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="exportFormat"
                value="svg"
                checked={exportFormat === "svg"}
                onChange={() => setExportFormat("svg")}
                className="h-4 w-4 appearance-none border border-border rounded-full checked:bg-primary checked:border-primary focus-visible:ring-2 focus-visible:ring-ring/50"
              />
              <span className="text-sm">
                <FileTextIcon className="h-3.5 w-3.5 mr-1" />
                SVG
              </span>
            </label>
          </div>
        </div>

        <div className="my-2 border-t border-border" />

        <Button
          className="w-full"
          onClick={() => exportAsImage(exportFormat)}
          disabled={isExporting || !chartElement}
          variant="default"
        >
          {isExporting ? (
            <>
              <span className="animate-spin mr-2">⟳</span>
              Exporting...
            </>
          ) : (
            <>
              <DownloadIcon className="mr-2 h-4 w-4" />
              Export as {exportFormat.toUpperCase()}
            </>
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          {exportFormat === "png"
            ? "High-resolution PNG image (2x scale)"
            : "Vector SVG - scalable without quality loss"}
        </p>
      </CardContent>
    </Card>
  );
}