"use client";

import { Stop, Location } from "@/lib/types";
import { calculateDistance, formatDistance, isWithinProximity } from "@/lib/geolocation";

interface StopViewProps {
  stop: Stop;
  userLocation: Location | null;
  isActive: boolean;
  onArrive?: () => void;
}

export default function StopView({
  stop,
  userLocation,
  isActive,
}: StopViewProps) {
  const distance = userLocation
    ? calculateDistance(userLocation, stop.location)
    : null;
  const isNearby = userLocation
    ? isWithinProximity(userLocation, stop.location, 50)
    : false;

  return (
    <div className={`transition-all duration-300 ${isActive ? "opacity-100" : "opacity-50"}`}>
      {/* Location Status */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isNearby
                ? "bg-green-500/20 text-green-500"
                : "bg-zinc-800 text-zinc-400"
            }`}
          >
            {isNearby ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            )}
          </div>
          {isNearby && (
            <div className="absolute inset-0 rounded-full bg-green-500/30 pulse-ring" />
          )}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold">{stop.name}</h2>
          {distance !== null && (
            <p className={`text-sm ${isNearby ? "text-green-500" : "text-zinc-400"}`}>
              {isNearby ? "You've arrived!" : `${formatDistance(distance)} away`}
            </p>
          )}
        </div>
      </div>

      {/* Address */}
      <div className="bg-zinc-900 rounded-xl p-4 mb-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-5 h-5 text-zinc-500 mt-0.5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
          </svg>
          <div>
            <p className="text-zinc-300 text-sm">{stop.address}</p>
            <p className="text-zinc-500 text-sm mt-1">{stop.standingSpot}</p>
          </div>
        </div>
      </div>

      {/* Open in Maps button */}
      <a
        href={`https://www.google.com/maps/dir/?api=1&destination=${stop.location.lat},${stop.location.lng}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 w-full bg-zinc-800 hover:bg-zinc-700 text-white py-3 px-4 rounded-xl transition-colors"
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
            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
          />
        </svg>
        Open in Maps
      </a>
    </div>
  );
}
