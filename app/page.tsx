"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { CakeIcon, CheckCircleIcon, Download } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { generateKundaliAction } from "@/app/action";
import logo from "@/lib/logo.png";
import {
  saveChart,
  deleteChart,
  type SavedChart,
} from "@/lib/chart-storage";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import KundaliForm from "@/components/forms/KundaliForm";
import KundaliChartsView from "@/components/charts/KundaliChartsView";
import FullChartDetails from "@/components/charts/FullChartDetails";
import SavedChartsList from "@/components/charts/SavedChartsList";
import KundaliReportLayout from "@/components/layout/KundaliReportLayout";
import AISummarySection from "@/components/ai/AISummarySection";
import HeaderNavigation from "@/components/layout/HeaderNavigation";
import DarkModeToggle from "@/components/layout/DarkModeToggle";

type ChartData = Awaited<ReturnType<typeof generateKundaliAction>>;

function Home() {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedChartsOpen, setSavedChartsOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState<SavedChart | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = useReducedMotion();

  type InitialForm = {
    bsYear: number;
    bsMonth: number;
    bsDay: number;
    birthTime: string;
    city: string;
  };

  function parseInitialForm(): InitialForm | null {
    const rawYear = searchParams.get("bsYear");
    const rawMonth = searchParams.get("bsMonth");
    const rawDay = searchParams.get("bsDay");
    const birthTime = searchParams.get("birthTime") ?? "";
    const city = searchParams.get("city") ?? "";

    const bsYear = Number(rawYear);
    const bsMonth = Number(rawMonth);
    const bsDay = Number(rawDay);

    if (
      !rawYear ||
      !rawMonth ||
      !rawDay ||
      !Number.isInteger(bsYear) ||
      !Number.isInteger(bsMonth) ||
      bsMonth < 1 ||
      bsMonth > 12 ||
      !Number.isInteger(bsDay) ||
      bsDay < 1 ||
      !/^\d{2}:\d{2}$/.test(birthTime) ||
      !city
    ) {
      return null;
    }

    return { bsYear, bsMonth, bsDay, birthTime, city };
  }

  const initialForm = parseInitialForm();

  useEffect(() => {
    if (!initialForm || chartData || loading || savedChartsOpen) return;
    const form = initialForm;
    async function autoGenerate() {
      const formData = new FormData();
      formData.set("bsYear", String(form.bsYear));
      formData.set("bsMonth", String(form.bsMonth));
      formData.set("bsDay", String(form.bsDay));
      formData.set("birthTime", form.birthTime);
      formData.set("city", form.city);
      try {
        const result = await generateKundaliAction(formData);
        setChartData(result);
      } catch {
        setError("Could not create the birth chart from the shared link.");
      }
    }
    autoGenerate();
  }, [initialForm, chartData, loading, savedChartsOpen]);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    try {
      const result = await generateKundaliAction(formData);
      setChartData(result);

      const bsYear = formData.get("bsYear");
      const bsMonth = formData.get("bsMonth");
      const bsDay = formData.get("bsDay");
      const birthTime = formData.get("birthTime");
      const city = formData.get("city");
      const params = new URLSearchParams();
      if (bsYear) params.set("bsYear", String(bsYear));
      if (bsMonth) params.set("bsMonth", String(bsMonth));
      if (bsDay) params.set("bsDay", String(bsDay));
      if (birthTime) params.set("birthTime", String(birthTime));
      if (city) params.set("city", String(city));
      router.replace(`?${params.toString()}`);
    } catch (submissionError) {
      setChartData(null);
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not create the birth chart.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLoadSavedChart(birthDetails: {
    bsYear: number;
    bsMonth: number;
    bsDay: number;
    birthTime: string;
    city: string;
  }) {
    setLoading(true);
    setError(null);
    setSavedChartsOpen(false);

    const formData = new FormData();
    formData.set("bsYear", String(birthDetails.bsYear));
    formData.set("bsMonth", String(birthDetails.bsMonth));
    formData.set("bsDay", String(birthDetails.bsDay));
    formData.set("birthTime", birthDetails.birthTime);
    formData.set("city", birthDetails.city);

    try {
      const result = await generateKundaliAction(formData);
      setChartData(result);

      const params = new URLSearchParams();
      params.set("bsYear", String(birthDetails.bsYear));
      params.set("bsMonth", String(birthDetails.bsMonth));
      params.set("bsDay", String(birthDetails.bsDay));
      params.set("birthTime", birthDetails.birthTime);
      params.set("city", birthDetails.city);
      router.replace(`?${params.toString()}`);
    } catch (submissionError) {
      setChartData(null);
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Could not load the saved birth chart.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveChart() {
    if (!chartData) return;

    const bsYear = searchParams.get("bsYear");
    const bsMonth = searchParams.get("bsMonth");
    const bsDay = searchParams.get("bsDay");
    const birthTime = searchParams.get("birthTime") ?? "";
    const city = searchParams.get("city") ?? "";

    if (!bsYear || !bsMonth || !bsDay || !birthTime || !city) return;

    const birthDetails = {
      bsYear: Number(bsYear),
      bsMonth: Number(bsMonth),
      bsDay: Number(bsDay),
      birthTime,
      city,
      lat: 0, // placeholder; not needed for save, chart data already computed
      lon: 0,
    };

    setSaving(true);
    setSavedOk(false);
    try {
      saveChart(chartData, birthDetails);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    } catch {
      setSaving(false);
      setSavedOk(false);
    } finally {
      setSaving(false);
    }
  }

  function handleDeleteSavedChart(id: string) {
    deleteChart(id);
    setSelectedChart((current) =>
      current?.id === id ? null : current,
    );
  }

  function handleConfirmSelectedChart() {
    if (!selectedChart) return;
    const { birthDetails } = selectedChart;
    setSelectedChart(null);
    handleLoadSavedChart(birthDetails);
  }

  return (
    <main
      className="min-h-screen bg-background font-sans text-foreground"
      lang="en"
    >
      <header className="relative flex h-21.25 items-center justify-between border-b border-b-border px-6 md:px-21">
        <Link href="/">
          <Image
            src={logo}
            alt="MeroJyotish"
            priority
            className="h-auto w-24 md:w-32"
          />
        </Link>
        <HeaderNavigation />
        <DarkModeToggle />
        <Drawer open={savedChartsOpen} onOpenChange={setSavedChartsOpen} swipeDirection="right">
          <DrawerTrigger render={<Button variant="outline" size="sm">Saved charts</Button>} />
          <DrawerContent className="data-[swipe-direction=right]:right-[11px] data-[swipe-axis=x]:top-[8px] data-[swipe-axis=x]:bottom-auto h-[784px] max-h-[calc(100dvh-16px)]">
            <DrawerHeader>
              <DrawerTitle>Saved birth charts</DrawerTitle>
              <DrawerDescription>
                View and load your previously saved birth charts.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <SavedChartsList
                selectedId={selectedChart?.id ?? null}
                onSelect={setSelectedChart}
                onDelete={handleDeleteSavedChart}
              />
            </div>
            <DrawerFooter>
              <Button
                type="button"
                className="h-[34px] w-full max-w-[350px] rounded-2xl bg-primary text-sidebar hover:bg-primary/80"
                disabled={!selectedChart}
                onClick={handleConfirmSelectedChart}
              >
                Load chart
              </Button>
              <DrawerClose
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="h-[32px] w-full max-w-[350px] rounded-2xl"
                  >
                    Cancel
                  </Button>
                }
              />
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </header>

      <section>
        <div className="mx-auto flex h-auto pb-8 max-w-318 flex-col items-center border-x border-border border-b px-5 pt-16">
          <div className="flex max-w-2xl flex-col items-center text-center">
            <div className="mb-8 inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
              <CakeIcon weight="regular" size={14} aria-hidden="true" />
              Birth chart studio
            </div>
            <h1 className="max-w-154.75 text-5xl font-semibold leading-13 tracking-tight text-primary md:text-6xl md:leading-[1.02]">
              The sky&apos;s map,
              <br />
              Story of your life!
            </h1>
            <p className="mt-4 max-w-136 w-full text-md leading-5 text-muted-foreground">
              Generate a precise North Indian lagna kundali from your Bikram Sambat birth details,
              with sidereal planetary positions and a readable
              panchang summary.
            </p>
            <Button
              variant="default"
              size="lg"
              className="mt-12"
              onClick={() =>
                document
                  .getElementById("birth-details")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Get Started
            </Button>
          </div>
        </div>

        <section className="min-h-140.5">
          <div
            id="birth-details"
            className="mx-auto min-h-140.5 w-full max-w-318 border-x border-border"
          >
            {chartData ? (
              <>
                <div className="border-b border-border px-4 md:pl-16 md:pr-16 md:w-full py-12 flex items-center justify-between">
                  <p className=" font-medium text-2xl md:max-w-150 md:w-full text-foreground">
                    The chart maps the exact geocentric celestial snapshot at birth, establishing the native&apos;s physical constitution, core life path and key patterns.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleSaveChart}
                    className="text-xs"
                    disabled={loading || saving}
                  >
                    <Download size={14} aria-hidden="true" />
                    {saving ? "Saving…" : savedOk ? "Saved!" : "Save chart"}
                  </Button>
                </div>
                <AnimatePresence>
                  {savedOk && (
                    <motion.div
                      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="fixed bottom-6 right-6 z-50 w-full max-w-[446px]"
                    >
                      <Alert
                        tone="success"
                        icon={<CheckCircleIcon size={16} aria-hidden="true" />}
                        title="Birth chart saved"
                        description={
                          <>
                            <p className="text-pretty">
                              Your birth card has been saved successfully.
                            </p>
                            <p className="text-pretty">
                              You can view it under &lsquo;Saved charts&rsquo;
                            </p>
                          </>
                        }
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                <KundaliReportLayout>
                  <div className="report-enter w-auto flex flex-col">
                    <section id="charts" className="scroll-mt-6">
                      <KundaliChartsView report={chartData} />
                    </section>

                    <FullChartDetails report={chartData} />

                    {/* AI Summary Section */}
                    <section className=" border-t border-border">
                      <AISummarySection reportData={chartData} />
                    </section>
                  </div>
                </KundaliReportLayout>
              </>
            ) : (
              <>
                <KundaliForm
                  onSubmit={handleSubmit}
                  loading={loading}
                  initialForm={initialForm ?? undefined}
                />
                {error && !chartData && (
                  <p className="mx-auto mt-3 max-w-96.75 rounded-lg border border-border bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                  </p>
                )}
              </>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Home />
    </Suspense>
  );
}
