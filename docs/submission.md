# Open Agentic Web Challenge submission draft

**Project name:** Threshold · Venue Access Desk

**Tagline:** Know what’s documented and what to ask before you book a venue.

**Built with:** JavaScript, HTML, CSS, Neuro SAN, HOCON, Open Agentic Web, GitHub Pages

**Try it out:** https://angsazendova.github.io/threshold-access/ (planned; deployment not verified)

**Source code:** https://github.com/angsazendova/threshold-access

**Official Devpost demo:** https://youtu.be/B66hseaNLfU — 1:36, narrated by the entrant in
Indonesian with English subtitles.

## Project story

### Inspiration

An “accessible” label can’t tell an event organizer whether the route to the actual room has
steps, whether the hearing loop works, or whether there’s a separate quiet space. A missing
answer shouldn’t be treated as a yes or a no. Threshold helps organizers turn that uncertainty
into specific questions they can ask before booking.

### What it does

Choose access requirements and compare three fictional venues. Threshold shows what the source
documents confirm, where they conflict, what barriers they identify, and what they leave
unanswered. For example, when Cedar Hall’s access guide lists a hearing loop but its room sheet
says it’s unavailable, Threshold shows both sources and gives the organizer a question to ask
the venue. The organizer can download a Markdown brief with the evidence and follow-up questions.
Threshold doesn’t contact or book venues, and the examples don’t certify any real location.

### How we built it

The evidence desk and Markdown export run in the browser without an account or a model. The
optional assistant runs a published Neuro SAN agent network in the browser using the visitor’s
selected tool-capable model. The access guide hands comparisons and contradictions to an evidence
auditor. Both agents call the same read-only evidence functions as the desk, and compatible agent
sites can use the published network to read the same sample data. The recorded demo disclosed its
scripted local model; the browser agents and evidence tools ran during the recording.

### Challenges we ran into

A quiet room and a step-free route are independent requirements: one can’t cancel out a barrier
to the other. We made evidence assessment deterministic so the desk and the assistant distinguish
missing information, contradictions and barriers the same way.

### Accomplishments that we're proud of

The evidence desk, optional assistant and downloadable brief all point back to the same source
excerpts. The core workflow works with no model, and the agent network exposes only read-only
access to fictional sample evidence.

### What we learned

Showing a contradiction is more useful than generating a confident recommendation. Showing
exactly what to ask gives the organizer a next step without pretending to verify a venue.

### What's next for Threshold

Test the workflow with event organizers and accessibility reviewers, and explore ways to record
when and under what conditions a venue’s access details were verified.

## Screenshots to upload

The following files are in the local `evidence/` directory and are intentionally excluded from Git:

- `evidence/threshold-overview.png` — evidence desk and fictional venue notice (cover image).
- `evidence/threshold-barrier.png` — the documented stair barrier at The Loom Studio.
- `evidence/threshold-assistant.png` — the browser assistant and evidence comparison.

## Submission checklist

- Verify the live GitHub Pages URL, public network and discovery files, partner/CORS check, and
  official Chrome Stage 1 conformance. Replace the deployment status note above once verified.
- Paste the project fields and story, add the official demo URL, and upload at least one
  screenshot to the [Devpost challenge](https://cognizant-agenticweb.devpost.com/).
