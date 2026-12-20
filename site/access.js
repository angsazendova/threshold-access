export const needs = [
  { id: "step_free", label: "Step-free route", detail: "Street to event room" },
  { id: "restroom", label: "Accessible restroom", detail: "On the event level" },
  { id: "quiet", label: "Quiet break space", detail: "Separate from the event" },
  { id: "hearing", label: "Hearing support", detail: "Working loop in the room" },
];

export const venues = [
  {
    id: "cedar", name: "Cedar Hall", area: "Riverside", mark: "CH",
    evidence: [
      ["confirmed", "The east entrance and event room are on the same level.", "Venue access guide"],
      ["confirmed", "An accessible restroom is opposite the event room.", "Venue floor plan"],
      ["unknown", "No separate break space is listed.", "Venue access guide"],
      ["conflict", "The access guide lists a loop; the event room sheet says it is unavailable.", "Access guide + room sheet"],
    ],
  },
  {
    id: "loom", name: "The Loom Studio", area: "Old Mill", mark: "LS",
    evidence: [
      ["barrier", "Four fixed steps lead to the event room; no alternative route is listed.", "Venue access guide"],
      ["unknown", "The floor plan does not label an accessible restroom.", "Venue floor plan"],
      ["confirmed", "A separate room off the lobby is reserved for quiet breaks.", "Event room sheet"],
      ["unknown", "The event room sheet does not mention a hearing loop.", "Event room sheet"],
    ],
  },
  {
    id: "orchard", name: "Orchard Library", area: "Market Square", mark: "OL",
    evidence: [
      ["confirmed", "A level courtyard entrance connects directly to the event room.", "Venue access guide"],
      ["confirmed", "A signed accessible restroom is on the event level.", "Venue floor plan"],
      ["confirmed", "The reading nook is a separate, bookable quiet room.", "Event room sheet"],
      ["unknown", "A portable loop is listed for the library, not for this room.", "Venue equipment list"],
    ],
  },
];

const followups = {
  step_free: "Can you confirm a step-free route all the way from the street to our event room?",
  restroom: "Is an accessible restroom available on the event level during our booking?",
  quiet: "Can you reserve a separate quiet break space for the full event?",
  hearing: "Can you confirm and test a working hearing loop in this event room before the event?",
};

export function assessVenue(venueId, requiredNeeds) {
  const venue = venues.find(({ id }) => id === venueId);
  if (!venue || !Array.isArray(requiredNeeds) || !requiredNeeds.length
      || requiredNeeds.some(id => !needs.some(need => need.id === id))) {
    return { ok: false, reason: "Choose a listed venue and at least one listed access need." };
  }
  const rows = needs.flatMap((need, index) => {
    if (!requiredNeeds.includes(need.id)) return [];
    const [status, note, source] = venue.evidence[index];
    return [{ ...need, status, note, source, question: status === "confirmed" ? null : followups[need.id] }];
  });
  const outcome = rows.some(row => row.status === "barrier") ? "barrier"
    : rows.some(row => row.status !== "confirmed") ? "verify" : "matched";
  return { ok: true, venue: venue.name, demoData: true, outcome, rows };
}

export function createBrief(assessment) {
  if (!assessment.ok) return "";
  const lines = assessment.rows.flatMap(row => [
    `- ${row.label} [${row.status}]: ${row.note} (${row.source}; sample evidence)`,
    ...(row.question ? [`  - Ask: ${row.question}`] : []),
  ]);
  return [`# ${assessment.venue} — access brief`, "", "Demo data only. This is not an accessibility certification.", "", ...lines, ""].join("\n");
}
