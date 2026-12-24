# Phase 02 verification

Phase 02 introduced industry templates, opportunity comparison, productization and v2 Business Case reports in [f17ed8a](https://github.com/JFeimster/capability-lab/commit/f17ed8a624a4f416f38433dca777e7bc93a87fd6). This record separates coverage of those capabilities from verification of the visitor guide and from production observations in earlier releases.

## Historical Phase 02 evidence

The [Batch 1 GitHub Actions run](https://github.com/JFeimster/capability-lab/actions/runs/51591413992) passed on commit `791b5797309dd3926d00c03d7ad351014fd0a543`. The local Node 22 handoff for that commit also recorded 30 engine tests, seven schema tests, one Chromium scenario, the HTTP smoke check and a dependency-free static build.

| Coverage | What passed in Batch 1 |
|---|---|
| Engine and registries | Template inventory, deterministic ranking, representative opportunity and productization decisions, prerequisite gates, report validation, and existing calculation and embed utility tests. |
| Report compatibility | Synthetic v1 Value and Business Case reports and a v2 Business Case report validated against the published schema and runtime importer. Tests covered rating and count limits, malformed metadata, and runtime checks for cross-field references and duplicate IDs. |
| Browser, local preview | At 390 CSS pixels in Chromium, the test activated the skip link from the keyboard, loaded templates, ranked opportunities, applied a selection, exercised productization gates, and exported and re-imported a v2 report in a fresh context. Re-export confirmed that the application recomputed a modified cached result from the imported inputs. |

[Batch 01C](BATCH-01C.md) contains earlier production and local browser observations. Its published route checks and synthetic iframe results predate Phase 02.

## Batch 2 local verification

The Batch 2 static build validated nine HTML routes and 36 public files. The local HTTP smoke test passed for all nine routes, including `/how-it-works/`, and the four existing embed views.

In local Chromium at 320 and 1440 CSS pixels, the home navigation opened the guide, the guide marked its active navigation link, the skip link moved keyboard focus to the main content, and the start button opened Discovery. Links to all four tools and privacy were visible, with no horizontal page overflow at either width. The test ran with page JavaScript disabled to verify that the guide can be read and navigated as static HTML.

## Verification still open

| Surface | Verification needed |
|---|---|
| Browsers and accessibility | Exercise Phase 02 in Firefox and Safari, and use a screen reader to assess form labels, status announcements, error recovery and the comparison workflow. The existing Chromium keyboard check covers a limited path. |
| Wix | Test the actual editor and published parent chain with synthetic inputs. Check compact layout, resize, clipboard, downloads and the standalone fallback on the real host. Earlier tests used synthetic parent pages. |
| Production | Match the production alias and deployment source commit, then verify affected routes, navigation and the Phase 02 import/export flow on that revision. A successful GitHub run establishes source checks. |
| Handoffs | Open each receiving tool and test its current fields and manual mapping with redacted or synthetic inputs. Confirm Stack Economics units and realization handling. An available route alone does not establish a working handoff. |
