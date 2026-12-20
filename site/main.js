import { assessVenue, createBrief, needs, venues } from "./access.js";
import { boot } from "./runtime/index.js";

const needGroup = document.querySelector("#needs");
const venueGroup = document.querySelector("#venues");
const rows = document.querySelector("#report-rows");
const download = document.querySelector("#download");
const statuses = { confirmed: "Documented", unknown: "No evidence", conflict: "Conflict", barrier: "Barrier" };
const outcomes = { matched: "Documented match", verify: "Verify first", barrier: "Barrier found" };

function node(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function option(group, type, name, value, title, description, checked, mark) {
  const label = node("label", "", "option");
  const input = node("input", "");
  Object.assign(input, { type, name, value, checked });
  const words = node("span", "", "option-text");
  words.append(node("strong", title), node("small", description));
  label.append(input);
  if (mark) label.append(node("span", mark, "venue-mark"));
  label.append(words);
  group.append(label);
}

for (const need of needs) {
  option(needGroup, "checkbox", "needs", need.id, need.label, need.detail, ["step_free", "quiet", "hearing"].includes(need.id));
}
for (const venue of venues) {
  option(venueGroup, "radio", "venue", venue.id, venue.name, venue.area, venue.id === "cedar", venue.mark);
}

function selection() {
  return assessVenue(venueGroup.querySelector("input:checked").value,
    [...needGroup.querySelectorAll("input:checked")].map(input => input.value));
}

function render() {
  const assessment = selection();
  const venue = venues.find(({ id }) => id === venueGroup.querySelector("input:checked").value);
  document.querySelector("#report-title").textContent = venue.name;
  document.querySelector("#report-subtitle").textContent = `${venue.area} · Fictional venue`;
  const badge = document.querySelector("#outcome");
  badge.textContent = assessment.ok ? outcomes[assessment.outcome] : "No needs selected";
  badge.dataset.status = assessment.ok ? assessment.outcome : "unknown";
  download.disabled = !assessment.ok;
  rows.replaceChildren();
  if (!assessment.ok) {
    rows.append(node("p", "Select at least one access need to check the evidence.", "empty"));
    return;
  }
  for (const row of assessment.rows) {
    const item = node("section", "", "report-row");
    const heading = node("div", "", "row-head");
    const status = node("span", statuses[row.status], "badge");
    status.dataset.status = row.status;
    heading.append(node("h3", row.label), status);
    item.append(heading, node("p", row.note), node("small", `SOURCE: ${row.source}`, "source"));
    if (row.question) item.append(node("p", `Ask: ${row.question}`, "question"));
    rows.append(item);
  }
}

needGroup.addEventListener("change", render);
venueGroup.addEventListener("change", render);
download.addEventListener("click", () => {
  const assessment = selection();
  if (!assessment.ok) return;
  const url = URL.createObjectURL(new Blob([createBrief(assessment)], { type: "text/markdown;charset=utf-8" }));
  const link = node("a", "");
  link.href = url;
  link.download = "threshold-access-brief.md";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
render();

const status = document.querySelector("#assistant-status");
try {
  await boot("#agent-app", { originUrl: new URL("./", import.meta.url).href });
  status.textContent = "Optional: connect a tool-capable model below. Your chat and tool results go to the provider you choose. Don’t include names or other personal details.";
} catch (error) {
  status.textContent = "The assistant could not start. The evidence desk above still works.";
  console.error("Threshold assistant startup failed", error);
}
