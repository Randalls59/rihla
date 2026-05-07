"use client";

import { useState } from "react";
import LandingHero from "@/components/trip-brief/LandingHero";
import ResultsPage from "@/components/results/ResultsPage";
import type { AppScreen, TripIntent } from "@/lib/types";

export default function Home() {
  const [screen, setScreen]       = useState<AppScreen>("landing");
  const [tripBrief, setTripBrief] = useState("");
  const [intent, setIntent]       = useState<TripIntent | null>(null);

  async function handleTripSubmit(message: string) {
    setTripBrief(message);
    setIntent(null);
    setScreen("results");

    // Parse intent in background while results skeleton shows
    try {
      const res = await fetch("/api/parse-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (data.intent) setIntent(data.intent);
    } catch {
      // no key — mock data renders fine without intent
    }
  }

  function handleReset() {
    setScreen("landing");
    setTripBrief("");
    setIntent(null);
  }

  return (
    <>
      {screen === "landing" && (
        <LandingHero onSubmit={handleTripSubmit} />
      )}
      {screen === "results" && (
        <ResultsPage
          tripBrief={tripBrief}
          intent={intent}
          onReset={handleReset}
        />
      )}
    </>
  );
}
