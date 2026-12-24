<img width="1200" height="825" alt="screenshot-v1" src="https://github.com/user-attachments/assets/59e8c95f-e349-4618-a249-12a6e976001d" />

# CAPABILITY//LAB

**Know what to build before you build it.**

An independent Moonshine Capital business capability intelligence toolkit. It helps a business owner identify a recurring problem, choose a private or external distribution strategy, quantify potential capacity value and generate a practical business case. StackLab remains the technical implementation environment; Capability Lab does not duplicate its plugin scaffolding, architecture designer, or native workspace.

## Quick start (Windows)

Prerequisite for preview and `npm run check`: Node.js 22 or later, including npm. These commands require no package installation, paid API, database, account, credentials or environment variables.

```powershell
Set-Location -LiteralPath 'C:\Users\jason\OneDrive\Desktop\Moonshine Capital\Engineering as Marketing Tools\capability-lab'
npm.cmd run check
npm.cmd start
```

Open **http://127.0.0.1:8080/**. Stop with Ctrl+C. If port 8080 is occupied:

```powershell
$env:PORT = '4175'
npm.cmd start
```

Do not use `file://` to open the HTML: ES modules and JSON fetch require an HTTP origin. The preview serves `site/`, applies the production content security policy (with local preview framing exceptions) and binds only to loopback. `npm.cmd run build` stages the public files to `dist/`. It does not deploy.

## Actual tools and routes

| Route | Output |
|---|---|
| `/` | Product homepage, source editorial, tool directory |
| `/discover/` | Weighted opportunity assessment, risk and prerequisite flags, example use cases, pilot actions |
| `/distribution/` | Private prototype, private operations, controlled pilot, customer/partner candidate or public candidate; five-stage roadmap |
| `/value/` | Annual recovered hours, capacity value, operating and development costs, first-year modeled ROI, value-based payback, strategic score and prerequisites |
| `/business-case/` | Six guided steps, executive review, conflicting-assumption flags, optional comparison and productization, portable exports and manual handoffs |
| `/how-it-works/` | Guide to the four tools, interpreting scores, and handling reports |
| `/examples/` | Fictional cases with distribution choices, modeled value, limits, and pilot steps |
| `/resources/` | Existing article/video/artwork and specialist tools |
| `/embed/` | Allowlisted tool/channel selection, tracked links, iframe HTML and community link fallback |
| `/privacy/` | Data handling and educational limitations |

Each assessment supports Markdown, JSON, copy, browser Print / Save as PDF, explicit session draft save/restore/clear, and validated Capability Lab JSON import. Each individual report can be imported into the combined case without replacing other module fields. Session data is tab/origin-specific. It is not automatically restored: choose **Restore session draft** in the destination. If storage is blocked or partitioned, use JSON export/import. Use only non-sensitive descriptions. Reports are saved on the user's device; nothing is uploaded. A report's cached result is never trusted during import; inputs are validated and results recalculated.

## Distribution and Wix

Use `?embed=1` on the same tool route (no duplicate logic). The embedded header/footer and editorial CTA section are hidden, with a standalone fallback link. The `/embed/` generator uses the intended production domain; verify the Vercel domain before distribution. Source tags are limited to safe channel identifiers. No analytics SDK or lead submission is included. An example iframe (after deployment):

```html
<iframe src="https://capabilitylab.vercel.app/distribution/?embed=1&amp;utm_source=wix&amp;utm_medium=article&amp;utm_campaign=capability-lab" title="Private vs Public Distribution Advisor" width="100%" height="1650" loading="lazy" style="border:0;max-width:100%"></iframe>
<a href="https://capabilitylab.vercel.app/distribution/">Open standalone tool</a>
```

The CSP allows self, Distilled Funding domains, and HTTPS Wix/Wixsite subdomains as frame ancestors. Every ancestor must be permitted. Verify in the actual Wix editor and published page; group posts should use a linked image or ordinary link unless the surface supports a validated embed. Clipboard, print, storage and download behavior can be restricted by host sandboxes. Use the standalone fallback. See [Embedding](docs/EMBEDDING.md).

## GitHub and Vercel

Clone [JFeimster/capability-lab](https://github.com/JFeimster/capability-lab) if you need a local copy, then follow the quick start above. GitHub Actions runs the repository checks on pushes and pull requests.

The existing Vercel project uses Git-backed production deployments from `main`. The tracked `vercel.json` builds with `npm run check`, serves `dist/`, and disables automatic Git deployments from other branches. The build needs no package install or environment variables. Verify the deployed commit and affected live routes after release.

See [Phase 02 QA](docs/PHASE-02-QA.md) for verification evidence and [Registry maintenance](docs/REGISTRY-MAINTENANCE.md) before editing shared models or data.

## Implementation structure

`site/` is the only public source tree; `scripts/` holds dependency-free Node validation, build and preview server; `tests/` contains engine, schema and browser tests; `docs/` contains source and deployment notes. `site/data/` holds versioned model, brand, tool, use-case and artwork registries. `site/assets/js/engine.mjs` contains all scoring and calculation logic; `app.mjs` renders the controls using DOM text APIs; `embed.mjs` provides constrained distribution and resize messaging. `site/assets/css/core.css` uses verified StackLab Capital Stack design tokens, hard-edged panels, bands and grid. Original article art is packaged as optimized WebP and independently branded SVG/PNG graphics are included. See [Source references](docs/SOURCE-REFERENCES.md), [Model](docs/MODEL.md) and [QA](docs/QA.md).

## Boundaries

No business data is sent to StackLab. Its native workspace accepts its own versioned artifacts and backups; use the portable Capability Lab Markdown/JSON business case as a **manual handoff**, not a StackLab import file. No external plugin packaging, publishing, or account action is performed. Weighted scores are authored planning heuristics, not empirically calibrated. Capacity value is not cash savings, forecast revenue, eligibility, or an approval decision. No trademark or hostname clearance has been conducted. The fonts are declared with the same family hierarchy as StackLab, but use locally available system fallbacks (no remote font service, no bundled font binaries). Windows PowerShell and browser/Wix acceptance must be verified on the intended machine.

## Phase 02 capability intelligence

The Business Case includes 30 illustrative industry templates, a comparison of up to 50 opportunities, and an independent productization assessment. Discovery also offers the template library. Templates are editable starting points, not evidence or permission to use sensitive data. Loading one resets review and distribution controls, and restores illustrative economics in the Business Case; review every assumption. Ratings range from unknown (0) to measured (4); recommendations are heuristics and prerequisites and risk gates take precedence over scores. External candidacy is a planning recommendation, not an approval.

Consolidated cases with Phase 02 inputs export as `capability-lab-report` schema 2.0.0. Module reports and cases without extensions remain v1; the Business Case also offers a v1 compatibility export that omits Phase 02 inputs. Imports validate inputs and recompute results locally. A v1 full-case import clears extension data, and a module import clears the selected candidate and productization conclusion. Session drafts remain local to the browser tab; JSON export is the manual fallback if session storage is unavailable. Reports may contain sensitive text, so redact before sharing.

Handoff links and the copyable assumptions are manual: no assessment is sent to StackLab and no native workspace import is claimed. For Stack Economics, use people × working days / 12 as monthly user-days, minutes per user-day as minutes per task, and apply realization once; fractional monthly volumes may be rounded by the receiving tool. Review limits and inputs in the receiving tool.

Schemas for consolidated reports and optional implementation briefs are in `docs/`. `npm run check` runs the engine suites, static validation and build without installing packages.

GitHub CI runs those checks, the local HTTP smoke test, report schema compatibility tests, and Chromium browser regressions on pushes and pull requests. To run the additional checks locally on Windows:

```powershell
node scripts/smoke.mjs
npm.cmd ci
npm.cmd run test:schema
npx.cmd playwright install chromium
npm.cmd run test:browser
```

The compatibility tests use synthetic v1 and v2 reports in `tests/fixtures/reports/` and check the published schema separately from runtime rules such as selected opportunity references. The test packages and Chromium installation are for local development and CI. The static site and Vercel build require no package installation.

## Phase 03 guided business case

Business Case now guides Discover, Prioritize (optional), Evaluate, Distribute, Productize (optional), and Review & Export. Use Previous or the visited-step navigation to edit earlier answers. Required steps validate and focus the rejected field before advancing. Inputs stay in the same controls while navigating. Optional steps require an explicit assessment or Skip; skipping Prioritize removes the comparison from this case, and skipping Productize leaves it unassessed.

Review includes modeled economics, recommendations, all input assumptions, prerequisites, evidence gaps, ordered actions and existing contextual StackLab links. Mark case reviewed records completion for the open page; edits invalidate that completion. Assumption edits also clear productization, and changed discovery clears candidate selection. Session restoration remains explicit and restores validated assessment inputs and assessed ratings; navigation progress and the review acknowledgment restart on reload. Reports retain existing v1/v2 contracts without storing presentation state.

See [Phase 03 QA and release notes](docs/PHASE-03-QA.md) for scoped changes, local evidence and remaining host verification limits.

## Intelligence library

Browse `/templates/` for 30 searchable starting points and `/industries/` for six industry guides. The generated pages contain static content and link to an explicit template preview in Discovery. See [Intelligence library](docs/INTELLIGENCE-LIBRARY.md) for registry and generation details.

## Knowledge and reference library

Open `/methodology/`, `/playbooks/`, `/glossary/`, `/developers/`, `/changelog/` and `/brand/` for model explanations, implementation guidance, terminology, existing portable contracts, release milestones and approved assets. See `docs/KNOWLEDGE-LIBRARY.md`.

## Decision workspaces

Use `/compare/`, `/productization/` and `/reports/` for local opportunity ranking, commercial readiness and portable report review. See `docs/DECISION-WORKSPACES.md`.
