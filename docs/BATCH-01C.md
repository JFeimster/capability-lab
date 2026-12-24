# Capability Lab Production Engineering Batch 01C

Verification date: December 24, 2026. Scope and acceptance criteria came from the two GitHub issues. [Functional verification #1](https://github.com/JFeimster/capability-lab/issues/1) · [SEO and deployments #2](https://github.com/JFeimster/capability-lab/issues/2)

## Release and repository

- The workspace root is the Capability Lab checkout. Local `HEAD`, `origin/main`, GitHub's live `refs/heads/main`, and the Vercel deployment source matched `bf08912de9d9a5cf2f31a7c4a829bd7b1d3a10db`. The branch started with a clean worktree.
- Vercel project `capabilitylab` is linked to `JFeimster/capability-lab` with production branch `main`. Deployment `dpl_7yH2F6MASdfPWW4toYNE8p4641tw` was READY, sourced from Git, and assigned to `capabilitylab.vercel.app`. The build used Node 26.x, skipped install, ran `npm run check`, passed 22 tests and staged 29 public files to `dist/`. The three listed project deployments were READY Production deployments. [Deployment and build logs](https://vercel.com/jason-feimsters-projects/capabilitylab/7yH2F6MASdfPWW4toYNE8p4641tw)
- The deployed source declares `git.deploymentEnabled.main=true` and `*=false`. The local patch adds `**=false` to cover slash-delimited refs under Vercel's documented glob syntax. Applying documented matching and rule precedence locally gives deploy for `main` and skip for `dev`, `feature/qa`, and `feature/team/qa`. The live Git trigger was observed for `main`. No non-main Git event was generated. [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration#git.deploymentenabled) · [Minimatch syntax](https://github.com/isaacs/minimatch#features)
- `file-manifest.json` is the original bootstrap checksum record. All 41 entries match the launch commit `f4058cb`. At `bf08912`, only the listed README hash differed. Commit `e3e342e` revised the README and `bf08912` added the screenshot, which is outside the bootstrap inventory. The manifest itself is also outside its own list. This batch preserves the historical manifest, the README revision, and the screenshot. The deployed PNG matches the Git asset with SHA-256 `16bc59d14ed2934cb6f71a23c6aee14a2a49c46f06472df370e5977fda066e42`.

## Browser verification

Playwright Chromium 149.0.7827.55 used synthetic inputs on the live site and the local candidate. Separate browser contexts and routed parent pages supplied synthetic iframe surfaces. No test pages were published.

| Surface | Checks and observed results |
| --- | --- |
| Discovery | Default human-led draft-only recommendation. All five illustrative examples loaded. Frequency edits updated score, removing review changed the recommendation, blank name blocked outputs, and reset restored the default. |
| Distribution Advisor | Default private prototype. Validated internal use remained private. External demand moved the scenario to controlled pilot, with separate partner and public candidate outcomes after the gates passed. Removing access returned the outcome to private prototype. |
| Value Scorecard | **625 hours, $21,875 gross annual value, $19,475 annual net, $16,475 first-year net.** A 50% realization rate gave 312.5 hours and $10,937.50 gross. Zero realization showed negative net with no payback. Zero modeled cost showed ROI as N/A. Empty, negative, fractional and above-limit user counts blocked report generation. |
| Business Case | All modules rendered with live recalculation. Conflicting inputs triggered reconciliation. Partial JSON import kept the other module fields, ignored a fabricated cached result and recomputed from inputs. Malformed, oversized, wrong-version, wrong-section and invalid-input files were rejected. |
| Reports | Each tool produced Markdown preview, verified clipboard content and named Markdown and JSON downloads. All four JSON exports re-imported. Each print button invoked the browser print function, and Chromium produced four PDFs under the print stylesheet. Windows clipboard line endings were normalized for the comparison. |
| Session drafts | Saved all three modules separately, merged them in Business Case on explicit restore, restored after reload, confirmed an independently opened tab had no draft, cleared storage while retaining current fields, and exercised the blocked-storage fallback. |
| Responsive and keyboard | Eight standalone routes and four compact views at 320, 390, 768 and 1440 CSS pixels. Visually reviewed the 320 px home, 390 px compact Value and 1440 px standalone Value. Verified Skip to content, forward and reverse Tab, Enter activation, field labels, focus outline and reduced motion. Retested the long-name and invalid-field defects on the candidate. |
| Embed generator | All 28 tool and channel combinations. Checked default and custom height, endpoints 320 and 4000, rejection of empty, fractional and out-of-range height, iframe title and fallback, standalone tracking, both clipboard actions and link-only Wix community output. |
| Embedded tools | All four compact views hid header, footer and editorial CTA and exposed a clean tracked standalone link. Each same-origin frame emitted a resize message and a changed height after resizing. The payload held only type, path and height. An allowlisted synthetic Distilled Funding parent loaded the live child. A disallowed parent and a disallowed grandparent were blocked by live CSP. Generated snippets in a synthetic Wix-origin parent successfully downloaded and re-imported all four JSON reports. Clipboard delegation passed for all four patched snippets with browser permission granted. |

## Verified defects and local corrections

| Severity | Reproduction on production | Local correction |
| --- | --- | --- |
| P1 | On Value, edit a valid input and click Download .json directly from the focused field. The first click can disappear when blur and change rebuild the controls. | Render on input and keep the export click intact. Verified a first-click download immediately after an edit. |
| P1 | Open Business Case at 320 px and enter a 79-character unbroken capability name. The heading and result content extend beyond the panel and are clipped. | Constrain the results grid so the content wraps within the panel. |
| P1 | Generate each tool's iframe and load the snippet from an allowed cross-origin parent. Click Copy Markdown. Chromium rejects the operation under the frame's permissions policy. | Generate the iframe with `allow="clipboard-write"`. Use a manual-copy message when permission is denied. The framing allowlist is unchanged. [MDN Permissions Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Permissions_Policy#iframes) |
| P2 | Clear the Value user count. The alert appears outside the fields, and the input has no invalid state or connection to the error. | Mark and outline the invalid control, place its error beside it, and restore its description when corrected. |
| P2 | Enter `35.001` as the hourly rate. The browser flags a step mismatch, while the calculator and exported JSON accept the rate. | Match the browser to the existing calculator and report contract. Fractional rates and previously exported precision are preserved. Whole-number fields still require whole numbers. |
| P2 | Open Discovery with `?utm_source=WIX&utm_medium=article` and follow Open Business Case. The dynamic link drops both parameters. | Apply the existing attribution sanitizer to dynamically rendered links. Cross-origin handoffs receive no added attribution. |
| P2 | Evaluate `feature/qa` against the deployed branch rules using documented glob matching. The single-star rule does not match the slash-delimited ref. | Add the recursive false rule in the local Vercel configuration and validate the exact rule set during build. This finding comes from configuration evaluation. Live behavior on a non-main push remains unobserved. |

## Production HTTP and SEO

All canonical responses and their Open Graph URLs use `https://capabilitylab.vercel.app`.

| Path | HTTP | Sitemap | Page title before the Capability Lab suffix |
| --- | --- | --- | --- |
| `/` | 200 | Yes | Business capability intelligence |
| `/discover/` | 200 | Yes | Capability Discovery |
| `/distribution/` | 200 | Yes | Private vs Public Advisor |
| `/value/` | 200 | Yes | Capability Value Scorecard |
| `/business-case/` | 200 | Yes | Business Case |
| `/resources/` | 200 | Yes | Resources & implementation |
| `/embed/` | 200 | Yes | Embed & share tools |
| `/privacy/` | 200 | No | Privacy and limitations |

- Each route had a distinct description, matching title and Open Graph title, Open Graph description and URL, and a large-image Twitter card. The shared social image returned HTTP 200. The slashless routes returned HTTP 200 with the slash-form canonical.
- `/sitemap.xml` and `/robots.txt` returned 200. The sitemap lists seven public canonical pages. Robots allows crawling and points to the canonical sitemap. Each tracked `?embed=1` tool URL returned 200 with the clean tool canonical in the response HTML and `noindex,follow` in the rendered browser DOM.
- The HTML responses included CSP with self-only scripts, styles and connections, and the expected `frame-ancestors` policy for self and the HTTPS Distilled Funding and Wix hosts. They also carried HSTS, `nosniff`, `strict-origin-when-cross-origin`, and denied camera, microphone, geolocation and payment in Permissions Policy. The browser confirmed the ancestor rule on synthetic hosts. [MDN frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors)
- `/README.md`, `/docs/QA.md`, `/tests/engine.test.mjs`, `/scripts/build.mjs`, `/package.json`, `/vercel.json`, `/file-manifest.json`, `/site/index.html`, `/dist/index.html` and `/.git/HEAD` returned 404. The 12 external CTA destinations returned 200 to HEAD requests after redirects. Video playback and external tool behavior were outside this check.

## Regression and Phase 02 handoff

- `npm.cmd run check` passes 26 tests, validates eight HTML routes and 29 public files, and builds `dist/`. `node scripts/smoke.mjs` passes the local route, asset, header, redirect and path-isolation checks. `git diff --check` passes.
- The local Chromium suite passed 23 scenarios, including four standalone report round trips and both mobile and desktop layouts. A separate synthetic HTTPS mirror of the local build verified generated iframe clipboard, JSON download and re-import for all four tools and the denied ancestor case.
- Phase 02 can use the tested v1 tool paths, registry and report schema as its engineering baseline. The production observations above describe the pre-release baseline. GitHub issues #1 and #2 record the release verification.
- Actual Wix editor and published ancestor chains, host sandbox behavior, screen readers and non-Chromium browsers remain unverified. The documented branch-rule check used read-only provider inspection and local evaluation. It did not exercise a live non-main Git trigger.
