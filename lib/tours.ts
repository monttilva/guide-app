import { Tour } from "./types";
import toursData from "@/data/tours.json";

export function getAllTours(): Tour[] {
  return toursData as Tour[];
}

export function getTourById(id: string): Tour | undefined {
  return (toursData as Tour[]).find((tour) => tour.id === id);
}

export function getStopById(tourId: string, stopId: string) {
  const tour = getTourById(tourId);
  if (!tour) return undefined;
  return tour.stops.find((stop) => stop.id === stopId);
}
