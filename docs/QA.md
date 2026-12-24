# Quality checks — Phase 01

See [Batch 01C production verification](BATCH-01C.md) for the later live and local browser results. The notes below describe the original Phase 01 packaging environment.

## Completed in this environment

- Node.js v22.16.0: 22 pure-engine tests passed, 0 failures. Article ROI example, bounds, realization, zero/negative cost edge cases, hard distribution gates, high-risk restrictions, conflicting assumptions, report round-trip, invalid imports, Markdown escaping, safe embeds and attribution.
- Registry/site validation passed: eight HTML routes, 28 public files, source-art references, unique IDs, weight sums, defaults, internal asset links, canonical tags, sitemap, main-only Vercel config and expected export values.
- Static build passed; only `site/` copied into `dist/`.
- Local HTTP smoke test passed: eight standalone page routes, four embed query routes, twelve resources, CSP and other security headers, request restrictions, unavailable paths and directory redirects.
- Actual approved source artwork visually inspected and optimized; verified source design tokens and layout rules adapted from StackLab.

## Not independently verified

Chromium is managed by environment policy (`URLBlocklist: *`) and blocked local navigation with `ERR_BLOCKED_BY_ADMINISTRATOR`. No browser rendering, visual screenshots, interactive DOM/clipboard/download testing, iframe resize execution or accessibility audit is claimed. No managed policy was altered. Windows PowerShell (`pwsh` / Windows PowerShell) is not installed in this environment, so the bootstrap was not executed on Windows. The embedded ZIP and file hash manifest are separately checked in packaging. Real Vercel production, Wix editor and iframe ancestor chain, custom domain availability and cross-browser behavior remain untested. This is a complete local build candidate, not a verified live deployment.

## Local acceptance before GitHub / Vercel

1. Execute bootstrap after reviewing it. Verify file integrity and Node checks finish successfully.
2. Run `npm.cmd start`; load `/`, all three tools, combined business case, resources, embed and privacy pages.
3. In Value Scorecard, confirm defaults: 625 annual hours, $21,875 gross annual capacity value, $19,475 annual net, $16,475 first-year net with $3,000 illustrative setup. Set realization to 50% (312.5 hours, $10,937.50 gross); clear a number and confirm error and unavailable exports. Restore valid values.
4. In Distribution Advisor, confirm default private prototype. Set external audience, all validation/demand/access/separation/support/platform answers to yes, classify data, and confirm appropriate candidate; unset access and confirm broader candidacy is withdrawn.
5. In Discovery, choose example, change name and score factors, confirm risk/approval flags and results. Use Tab/Shift+Tab/Enter; verify focus and screen-reader labels.
6. Copy, download .md and .json; import a single module in Business Case and confirm other inputs remain unchanged. Save session in module; restore in combined case; clear saved session. Check invalid JSON and stale results do not import.
7. Test 320px, 390px, tablet and desktop widths, no horizontal clipping, readable controls, focus, reduced motion. Open `?embed=1`; confirm chrome hidden and standalone link visible. Verify browser Print/Save as PDF and downloads.
8. Test actual Wix HTML/site embed, ancestor chain, clipboard, download, scroll and optional resize; use standalone link for any restriction. Verify deployed canonical URL, security headers and all external CTAs. Do not publish unverified hostnames.

`node scripts/smoke.mjs` reruns local HTTP checks; `npm.cmd run check` runs unit tests, registry validation and build. No external network required for either.
