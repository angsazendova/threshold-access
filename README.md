# Threshold · Venue Access Desk

Threshold: venue access evidence desk, an Agentic Web app for the Open Agentic Web Challenge.

[Official Devpost demo on YouTube](https://youtu.be/B66hseaNLfU) (1:36, entrant narration in
Indonesian with English subtitles).

A static-first tool for event organizers who need to verify specific conditions before choosing
a venue. Select requirements to see documented matches, barriers, missing records and conflicting
claims separately. Download a Markdown brief with the source excerpts and the exact questions to
ask the venue. The sample directory is fictional, not a booking service or a certification.

The desk and download need no AI account. The optional browser assistant delegates comparisons
and conflicting evidence to an evidence auditor. Both agents use the same read-only evidence
functions as the desk. The assistant uses your selected tool-capable provider directly; it
does not send the provider key to Threshold or other agent sites. To limit charges, verify the
provider and model pricing before sending a prompt. The default OpenRouter free router needs
your own account/key, is subject to availability and limits, and is not guaranteed to select
a suitable model. You can choose another supported model in settings. Do not enter names or
other personal details in chat.

## Local development and checks

Use Node.js 22+ and Chrome 120+. The app has no build step or npm dependencies. With
[agentic-web](https://github.com/cognizant-ai-labs/agentic-web) cloned alongside this repository:

```sh
node --test
node ../agentic-web/skills/agentify-website/scripts/build_network.mjs site/threshold.hocon --manifest site/agent-manifest.json --check
node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs site --host 127.0.0.1 --port 8080
# In another terminal:
node ../agentic-web/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
node ../agentic-web/skills/agentify-website/scripts/check_partner.mjs http://127.0.0.1:8080/threshold
```

The local conformance check can run without a provider key (its scripted browser exchange
still runs; the live request is skipped). After updating the HOCON or manifest, run the
same build command without `--check`, then review the generated files. The unmodified vendored
runtime and generation scripts were taken from agentic-web
[`588a6b1`](https://github.com/cognizant-ai-labs/agentic-web/tree/588a6b150af31d513a3a8df1be2349d51eabeb58);
see [runtime attribution](site/runtime/README.md) and [Apache 2.0 license](LICENSE).

## Deployment

Public repository: [`angsazendova/threshold-access`](https://github.com/angsazendova/threshold-access). Choose **GitHub Actions** under
Settings → Pages. The included workflow publishes only `site/` on every push to `main`.
The expected project URL is `https://angsazendova.github.io/threshold-access/`. No secrets or
server are needed. The browser runtime never loads coded-tool workers on this site; no such
tools are published. The peer bridge serves only public fictional sample data, with no
access to UI selections or provider keys. Threshold does not call out to network peers.

After the first deployment, run the official conformance check against the public URL.
Verify HTTPS and the actual cross-origin responses for `agent-manifest.json`,
`threshold.network.json` and `links.json`, and confirm the project subpath works end-to-end.
