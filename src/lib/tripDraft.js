import { addDays, formatDateRange, formatTripDay, parseAmount } from "./tripUtils.js";

export const TRAVEL_STYLES = ["Culture", "Food", "Nature", "Adventure", "Relaxation", "Shopping", "Romantic", "Luxury"];
export const SPENDING_LEVELS = ["Budget", "Moderate", "Comfortable", "Luxury"];

export const pluralize = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

export const sumCosts = (activities = []) =>
  activities.reduce((total, activity) => total + (parseAmount(activity.cost) || 0), 0);

/** Renumbers and re-dates days, and keeps the end date in step with how many there are. */
export function withDays(trip, days) {
  return {
    ...trip,
    days: days.map((day, index) => ({ ...day, day: index + 1, date: formatTripDay(trip.startDate, index) })),
    endDate: addDays(trip.startDate, days.length - 1) || trip.endDate
  };
}

export const createDay = () => ({ title: "", summary: "", notes: "", activities: [] });

/** Adds empty days or drops days from the end. */
export function resizeDays(days, count) {
  return Array.from({ length: count }, (_, index) => days[index] || createDay());
}

export function moveItem(list, from, to) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Adds the display text that sharing and printing need. */
export const describeTrip = (trip) => ({
  ...trip,
  itinerary: trip.days,
  dates: formatDateRange(trip.startDate, trip.endDate),
  travelers: pluralize(trip.travelers, "traveler"),
  approxBudget: trip.budget ? `$${trip.budget.toLocaleString("en-US")}` : null
});
