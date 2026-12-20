import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { assessVenue, createBrief, needs, venues } from "../site/access.js";
import { registerActions } from "../site/site-actions.js";
import { registerActions as registerBridge } from "../site/bridge/bridge-actions.js";
import { ActionRegistry } from "../site/runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../site/runtime/kernel.js";

test("a conflicting source is not confirmation, and an undocumented room is not a barrier", () => {
  const report = assessVenue("cedar", ["step_free", "quiet", "hearing"]);
  assert.equal(report.outcome, "verify");
  assert.deepEqual(report.rows.map(row => row.status), ["confirmed", "unknown", "conflict"]);
  assert.equal(report.rows[0].question, null);
  assert.equal(report.rows[2].source, "Access guide + room sheet");
  assert.match(report.rows[2].question, /test a working hearing loop/);
});

test("only selected needs count and a documented barrier takes precedence", () => {
  assert.equal(assessVenue("loom", ["quiet"]).outcome, "matched");
  assert.equal(assessVenue("loom", ["restroom", "step_free"]).outcome, "barrier");
  assert.deepEqual(assessVenue("orchard", ["quiet", "quiet"]).rows.map(row => row.id), ["quiet"]);
});

test("invalid selections do not create a report or a brief", () => {
  for (const [venue, selection] of [["invalid", ["quiet"]], ["loom", []], ["loom", ["oxygen"]], ["loom", "quiet"]]) {
    const result = assessVenue(venue, selection);
    assert.equal(result.ok, false);
    assert.equal(createBrief(result), "");
  }
});

test("all fictional venue evidence rows map to a recognized status and source", () => {
  for (const venue of venues) {
    const report = assessVenue(venue.id, needs.map(need => need.id));
    assert.equal(report.demoData, true);
    assert.equal(report.rows.length, needs.length);
    for (const row of report.rows) {
      assert.ok(["confirmed", "unknown", "conflict", "barrier"].includes(row.status));
      assert.ok(row.source && row.note);
    }
  }
});

test("the downloaded brief carries the evidence, exact question and demo warning", () => {
  const brief = createBrief(assessVenue("orchard", ["quiet", "hearing"]));
  assert.match(brief, /^# Orchard Library/);
  assert.match(brief, /Demo data only/);
  assert.match(brief, /Quiet break space \[confirmed\]/);
  assert.match(brief, /Hearing support \[unknown\]/);
  assert.match(brief, /Venue equipment list; sample evidence/);
  assert.match(brief, /Ask: Can you confirm and test a working hearing loop/);
  assert.doesNotMatch(brief, /Step-free route/);
});

test("site and bridge tools reuse the same public evidence and expose no writes", () => {
  const actions = [];
  const crossSite = [];
  registerActions({ register: action => actions.push(action) });
  registerBridge({ register: action => crossSite.push(action) });
  const [directory, assess] = actions;
  const registry = new ActionRegistry();
  const scope = { base: "https://example.com", network: "threshold" };
  registerActions({ register: action => registry.register(scope, action) });
  assert.equal(registry.catalog(scope).length, 2);
  const args = { venueId: "cedar", requiredNeeds: ["hearing"] };
  assert.equal(directory.execute().venues.length, venues.length);
  assert.deepEqual(assess.execute(args), assessVenue(args.venueId, args.requiredNeeds));
  assert.deepEqual(crossSite.map(action => action.name), actions.map(action => action.name));
  for (const [index, action] of crossSite.entries()) {
    assert.equal(action.effect, "read");
    assert.equal(action.availability, "bridge");
    assert.deepEqual(action.callerOrigins, ["*"]);
    assert.deepEqual(action.execute(args), actions[index].execute(args));
  }
});

test("manifest points to the validated resolved network and matching tool registration", async () => {
  const base = new URL("../site/", import.meta.url);
  const manifest = JSON.parse(await readFile(new URL("agent-manifest.json", base), "utf8"));
  const [published] = manifest.networks;
  const network = JSON.parse(await readFile(new URL(published.hocon, base), "utf8"));
  const validation = validateNetwork(new AgentNetwork(network, published.name));
  assert.deepEqual(validation.errors, []);
  assert.equal(network.name, published.name);
  assert.equal(network.front_man, published.front_man);
  assert.deepEqual(published.sample_queries, network.metadata.sample_queries);
  const registrations = [];
  registerActions({ register: action => registrations.push(action.name) });
  assert.deepEqual(registrations, manifest.actions.agentTools);
  assert.deepEqual(network.tools.filter(tool => tool.toolbox).map(tool => tool.toolbox), registrations.map(name => `website_${name}`));
  assert.equal(manifest.llm_router.mock, false);
  assert.equal(manifest.deployment.mode, "static");
});
