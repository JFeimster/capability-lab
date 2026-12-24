# Phase 03: Guided Business Case Experience

Baseline: `a62ec2ccfb6acdafdc77088326cef819a00c113e`.

## Release scope

- Six guided steps reuse the existing form fields, engine, Phase 02 assessments, registries and export/import paths. A presentation controller manages visited steps, progress, focus and completion without a runtime dependency.
- Previous and visited-step navigation preserve inputs. Required step validation identifies and focuses invalid fields; corrected inputs recover locally. Comparison and commercial readiness have explicit skip actions and remain unassessed when omitted.
- Executive review and Markdown emphasize recommendations, modeled capacity value, prerequisites, evidence gaps and ordered actions. Review exposes all input assumptions and the existing manual StackLab handoffs. Print uses the full consolidated result without the navigation or form.
- Earlier edits invalidate the review acknowledgment; changed assumptions clear productization, and changed discovery clears candidate selection. Imported and restored assessed ratings populate their controls. Candidate descriptions are normalized through the existing validator.
- Existing standalone routes, educational pages, embed behavior, local-only handling, v1/v2 report contracts, compatibility export and explicit session save/restore/clear remain in place. Navigation and review acknowledgment are page state, deliberately excluded from report schemas and saved sessions.

## Local verification

- `npm run check`: 31 engine/Phase 02 tests; validation of ten routes, registries, references and deployment settings; static build.
- `npm run test:schema`: eight tests, including optional omissions without synthesized results and existing saved v1/v2 fixtures.
- `npm run test:browser`: three Chromium flows at 390px mobile and 1280px desktop widths. Coverage includes template comparison/selection, navigation, keyboard entry and validation focus, optional-step enforcement/skipping, previous-step edits, completion invalidation, invalid-input recovery, Markdown/JSON downloads, v1 compatibility download, cached-result tampering, explicit v1/v2 session restoration, invalid import recovery, denied storage, print invocation/media and embedded presentation. Horizontal overflow assertions cover mobile and desktop.
- `node scripts/smoke.mjs`: all ten routes, four embed query routes, supporting assets and security headers passed.

## Limits and handoff

No production review, deployment polling, screenshots, paid services or Phase 04 work. Existing GitHub CI and production-only Vercel configuration are unchanged. Browser print invocation and print media were checked; an actual PDF and a physical printer were not inspected. Real Wix ancestry, sandbox permissions, clipboard behavior and assistive-technology acceptance remain host-specific checks. Unsubmitted optional rating drafts and presentation progress are not part of the report/session contract; assessed ratings and core inputs are restored explicitly.
