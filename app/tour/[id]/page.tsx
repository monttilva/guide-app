"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { getTourById } from "@/lib/tours";
import { useGeolocation } from "@/components/useGeolocation";
import { isWithinProximity } from "@/lib/geolocation";
import { Stop, Tour } from "@/lib/types";
import ProgressBar from "@/components/ProgressBar";
import StopView from "@/components/StopView";
import AudioPlayer from "@/components/AudioPlayer";

export default function TourPage() {
  const params = useParams();
  const router = useRouter();
  const tourId = params.id as string;

  const [tour, setTour] = useState<Tour | null>(null);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [narration, setNarration] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoadingNarration, setIsLoadingNarration] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);
  const [autoPlayTriggered, setAutoPlayTriggered] = useState(false);

  const { position, error: locationError, loading: locationLoading } = useGeolocation();

  // Load tour data
  useEffect(() => {
    const tourData = getTourById(tourId);
    if (tourData) {
      setTour(tourData);
    }
  }, [tourId]);

  const currentStop = tour?.stops[currentStopIndex];

  // Check proximity and trigger arrival
  useEffect(() => {
    if (!currentStop || !position) return;

    const isNearby = isWithinProximity(position, currentStop.location, 50);

    if (isNearby && !hasArrived) {
      setHasArrived(true);
      // Auto-load narration when arriving
      if (!autoPlayTriggered) {
        setAutoPlayTriggered(true);
        loadNarration();
      }
    }
  }, [position, currentStop, hasArrived, autoPlayTriggered]);

  const loadNarration = useCallback(async () => {
    if (!tour || !currentStop) return;

    setIsLoadingNarration(true);
    setNarration(null);
    setAudioUrl(null);

    try {
      const response = await fetch("/api/narration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stopName: currentStop.name,
          standingSpot: currentStop.standingSpot,
          promptHints: currentStop.promptHints,
          tourName: tour.name,
          city: tour.city,
        }),
      });

      if (!response.ok) throw new Error("Failed to generate narration");

      const data = await response.json();
      setNarration(data.narration);
      setIsLoadingNarration(false);

      // Now generate speech
      loadSpeech(data.narration);
    } catch (error) {
      console.error("Narration error:", error);
      setIsLoadingNarration(false);
    }
  }, [tour, currentStop]);

  const loadSpeech = async (text: string) => {
    setIsLoadingAudio(true);

    try {
      const response = await fetch("/api/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("Speech error:", error);
        setIsLoadingAudio(false);
        return;
      }

      const audioBlob = await response.blob();
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
    } catch (error) {
      console.error("Speech error:", error);
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const goToNextStop = () => {
    if (!tour) return;

    if (currentStopIndex < tour.stops.length - 1) {
      setCurrentStopIndex((prev) => prev + 1);
      setHasArrived(false);
      setAutoPlayTriggered(false);
      setNarration(null);
      setAudioUrl(null);
    }
  };

  const goToPreviousStop = () => {
    if (currentStopIndex > 0) {
      setCurrentStopIndex((prev) => prev - 1);
      setHasArrived(false);
      setAutoPlayTriggered(false);
      setNarration(null);
      setAudioUrl(null);
    }
  };

  if (!tour) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-zinc-600 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-zinc-400">Loading tour...</p>
        </div>
      </div>
    );
  }

  const isLastStop = currentStopIndex === tour.stops.length - 1;

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-800">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={() => router.push("/")}
              className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center hover:bg-zinc-700 transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <div className="flex-1">
              <h1 className="text-lg font-semibold truncate">{tour.name}</h1>
              <p className="text-xs text-zinc-500">{tour.city}</p>
            </div>
          </div>
          <ProgressBar current={currentStopIndex} total={tour.stops.length} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6 overflow-y-auto">
        {/* Location Status */}
        {locationLoading && (
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-blue-400 text-sm">Getting your location...</p>
            </div>
          </div>
        )}

        {locationError && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
            <p className="text-red-400 text-sm">{locationError}</p>
          </div>
        )}

        {/* Current Stop */}
        {currentStop && (
          <StopView
            stop={currentStop}
            userLocation={position}
            isActive={true}
          />
        )}

        {/* Narration Section */}
        <div className="mt-6">
          {!narration && !isLoadingNarration && (
            <button
              onClick={loadNarration}
              className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 px-6 rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
              Start Narration
            </button>
          )}

          {isLoadingNarration && (
            <div className="bg-zinc-900 rounded-xl p-6 text-center">
              <div className="w-10 h-10 border-2 border-zinc-600 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-zinc-400">Generating narration...</p>
            </div>
          )}

          {narration && (
            <div className="space-y-4">
              <AudioPlayer
                audioUrl={audioUrl}
                isLoading={isLoadingAudio}
              />

              {/* Narration Text */}
              <div className="bg-zinc-900 rounded-xl p-4 max-h-64 overflow-y-auto hide-scrollbar">
                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                  {narration}
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Navigation Footer */}
      <footer className="sticky bottom-0 bg-zinc-950/80 backdrop-blur-lg border-t border-zinc-800">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex gap-3">
            <button
              onClick={goToPreviousStop}
              disabled={currentStopIndex === 0}
              className="flex-1 bg-zinc-800 text-white py-3 px-4 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={isLastStop ? () => router.push("/") : goToNextStop}
              className="flex-1 bg-white text-black py-3 px-4 rounded-xl font-medium hover:bg-zinc-200 transition-colors"
            >
              {isLastStop ? "Finish Tour" : "Next Stop"}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
