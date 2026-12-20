import { assessVenue, needs, venues } from "./access.js";

export function registerActions(actions) {
  actions.register({
    name: "read_demo_directory",
    description: "List the public sample venues and supported access needs. Use before comparing venues or if the visitor has not supplied valid identifiers. All data is fictional.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({
      demoData: true,
      venues: venues.map(({ id, name, area }) => ({ id, name, area })),
      needs: needs.map(({ id, label }) => ({ id, label })),
    }),
  });
  actions.register({
    name: "assess_venue_evidence",
    description: "Check a sample venue against specific required needs; returns evidence, gaps, and exact follow-up questions. For an unspecified need, ask the visitor rather than guessing.",
    effect: "read",
    inputSchema: {
      type: "object",
      properties: {
        venueId: { type: "string", enum: venues.map(({ id }) => id) },
        requiredNeeds: { type: "array", minItems: 1, maxItems: needs.length, items: { type: "string", enum: needs.map(({ id }) => id) } },
      },
      required: ["venueId", "requiredNeeds"],
      additionalProperties: false,
    },
    execute: ({ venueId, requiredNeeds }) => assessVenue(venueId, requiredNeeds),
  });
}
