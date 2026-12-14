import { escapeHtml } from "../lib/html.js";
import { pluralize, sumCosts } from "../lib/tripDraft.js";

const PRINT_STYLES = `
  @page { size: A4; margin: 18mm 16mm; }
  body { margin: 0; color: #12372e; font: 11pt/1.5 "Mona Sans", "Segoe UI", sans-serif; }
  h1, h2 { font-family: "Mona Sans", "Segoe UI", sans-serif; font-weight: 600; line-height: 1.15; }
  h1 { margin: 0 0 4pt; font-size: 28pt; }
  h2 { margin: 0; font-size: 16pt; }
  p { margin: 0; }
  .muted { color: #5b7068; }
  section { margin-top: 20pt; padding-top: 12pt; border-top: 1pt solid #c9d6d0; }
  .notes { margin-top: 6pt; }
  .activity { display: grid; grid-template-columns: 78pt 1fr; gap: 12pt; margin-top: 10pt; break-inside: avoid; }
  .activity strong { display: block; }
  h2, .day-date { break-after: avoid; }
`;

// Shared trips contain text written by other people, so everything is escaped before it becomes HTML
const line = (text, className = "") => (text ? `<p class="${className}">${escapeHtml(text)}</p>` : "");

function renderActivity(activity) {
  return `
    <div class="activity">
      <div>${line(activity.time)}${line(activity.duration, "muted")}</div>
      <div>
        <strong>${escapeHtml(activity.name)}</strong>
        ${line(activity.description)}
        ${line(activity.location, "muted")}
        ${line(activity.notes)}
        ${activity.cost > 0 ? line(`About $${activity.cost}`, "muted") : ""}
      </div>
    </div>`;
}

function renderDay(day) {
  return `
    <section>
      ${line(day.date, "muted day-date")}
      <h2>${escapeHtml(day.title || "Nothing planned yet")}</h2>
      ${line(day.notes, "notes")}
      ${day.activities.map(renderActivity).join("")}
    </section>`;
}

export const pdfExportService = {
  /** Opens a printable copy of the trip. Returns false when the browser blocked the window. */
  exportTripToPdf(trip) {
    const printWindow = window.open("", "_blank", "width=900,height=800");
    if (!printWindow) return false;

    const days = trip.itinerary || trip.days || [];
    const total = sumCosts(days.flatMap((day) => day.activities));
    const summary = [trip.fullDestination || trip.destination, trip.dates, pluralize(days.length, "day"), trip.travelers].filter(Boolean);
    printWindow.document.write(`<!doctype html>
      <html lang="en">
        <head><meta charset="utf-8"><title>${escapeHtml(trip.title)}</title><style>${PRINT_STYLES}</style></head>
        <body>
          <h1>${escapeHtml(trip.title)}</h1>
          ${line(summary.join(", "), "muted")}
          ${total > 0 ? line(`Planned activities: about $${total}`, "muted") : ""}
          ${days.map(renderDay).join("")}
        </body>
      </html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    return true;
  }
};
