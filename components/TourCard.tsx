"use client";

import Link from "next/link";
import { Tour } from "@/lib/types";

interface TourCardProps {
  tour: Tour;
}

export default function TourCard({ tour }: TourCardProps) {
  return (
    <Link href={`/tour/${tour.id}`}>
      <div className="bg-zinc-900 rounded-2xl p-6 hover:bg-zinc-800 transition-colors border border-zinc-800 hover:border-zinc-700">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-xl font-semibold mb-1">{tour.name}</h2>
            <p className="text-zinc-400 text-sm">{tour.city}</p>
          </div>
          <div className="flex items-center gap-1 bg-zinc-800 px-3 py-1 rounded-full">
            <svg
              className="w-4 h-4 text-zinc-400"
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
            <span className="text-sm text-zinc-400">{tour.stops.length} stops</span>
          </div>
        </div>

        <p className="text-zinc-300 text-sm mb-4 line-clamp-2">
          {tour.description}
        </p>

        <div className="flex gap-4 text-sm text-zinc-500">
          <div className="flex items-center gap-1">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{tour.duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
            <span>{tour.distance}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
