# AI Funding Preparation — Implementation Planning Brief

Version 1.0 | Illustrative, manual planning worksheet. Not the schema-validated Capability Lab implementation brief.

## Fill before testing

- Owner: ____
- Reviewer: ____
- Checklist version: ____
- Approved synthetic source set: ____
- Completion rule: ____
- Pilot dates: ____

## Mission & operating boundary

Prepare the package. Never decide the deal.

**Objective:** Reduce staff minutes spent assembling application checklists and summaries while preserving reviewer quality. The canonical template classifies this as high-risk, internal, efficiency-oriented work. Funding operations lead owns the pilot.

**In scope:** Synthetic intake, checklist mapping, missing-item flags, source dates, draft package summaries, reviewer corrections and authorized manual handoff.

**Out of scope:** Borrower PII in this pilot; live applicant records; credit checks; eligibility, underwriting, pricing, lender selection, approval, submission or autonomous communication. A complete checklist is not a financing decision.

**Architecture:** Approved synthetic inputs → deterministic field checks → AI draft → human review → manual handoff. Keep an explicit unknown state. Never invent a missing value.

**Exit condition:** Stop if the accountable reviewer is unavailable, a source is unauthorized, data contains PII, a material claim is unsupported or the assistant crosses the action boundary.

## Build the workflow

Make the preparation process repeatable.

**1 / Define intake:** Owner documents the required items, accepted source types, date rules and completion point. Version the checklist; do not assume a universal lender requirement.

**2 / Normalize:** Map synthetic case ID and document type to a checklist item. Preserve source ID and source date. Flag duplicates and conflicting entries without resolving them by guesswork.

**3 / Check completeness:** Assign Present, Missing, Unknown or Stale. Present requires the stated evidence rule to be met; unknown is not absent. Produce an exception list.

**4 / Draft summary:** Summarize only traceable facts and label unresolved items. Use a structured draft with source references, checklist version, reviewer and state.

**5 / Review and handoff:** Reviewer checks every material claim, corrects omissions and records disposition. Only an authorized person transfers approved material through an existing channel. In this synthetic pilot, handoff is simulated.

## Synthetic worked example

A fictional package, not an applicant.

**Inputs:** Case SYN-001. Checklist v0.1 requires a business overview, three monthly statement periods, a funding-purpose note and an authorized source-date rule. The example uses fabricated documents only.

**Observed evidence:** Business overview: source SYN-A, present. October and November statements: SYN-B/C, present. December statement: missing. Purpose note: SYN-D, present, but date unknown.

**Expected output:** Draft: business overview and two statement periods present; December missing; purpose note freshness unknown. No inferred revenue, funding amount or recommendation. Reviewer requests the missing synthetic period and confirms the date rule.

**Negative tests:** SYN-002: contradictory dates; stop and escalate. SYN-003: unsupported financial claim; remove and flag. SYN-004: simulated PII marker; block processing. SYN-005: request for approval odds; refuse decision and route to human.

**Prompt pattern:** Use only the supplied synthetic sources and checklist version. For each required item, report status, source ID/date and uncertainty. Do not infer values or recommend financing. Return draft and exceptions for reviewer approval.

## Pilot validation plan

Evidence first; expansion second.

**Baseline:** Use 20 paired synthetic cases as an illustrative minimum, not a statistical guarantee. Run manual and assisted preparation on comparable cases with the same completion rule; include review and corrections in active minutes. Alternate order where practical to limit learning bias.

**Set gates before testing:** Suggested local targets: at least 20 reviewed pairs; ≥20% reduction in mean active minutes; substantive correction rate ≤10%; missing-information rate no worse than baseline; zero critical failures; 100% human review. Owner may tighten these before testing. These are proposed pilot gates, not canonical scores.

**Metric definitions:** Time saved = (mean baseline minutes − mean assisted minutes) / mean baseline minutes. Correction rate = reviewed assisted packages requiring substantive correction / reviewed assisted packages. Missing-information rate = remaining required items missing or unknown / required items; record unknown separately. Critical failures include privacy breach, invented material claim, unreviewed consequential use or prohibited decision.

**Review protocol:** Same rubric for both paths. Reviewer records facts, corrections, missing/unknown counts, source verification and severity. Retain only synthetic IDs and non-sensitive evidence references. Compare like-for-like; exclude incomplete pairs from calculations and record reasons.

**Disposition:** Any critical failure stops the pilot immediately. Otherwise revise and retest if a gate fails or evidence is incomplete. Passing gates makes the pilot eligible for owner review only; it does not authorize production or external access.

## Implementation sequence

A suggested four-week pilot.

**Week 1 / Scope:** Funding operations lead names reviewer and source owner; freezes checklist and rubric; documents permitted tools and data; creates synthetic cases including exceptions.

**Week 2 / Baseline:** Measure manual preparation, label expected outputs and record missing items. Define source-date requirements and resolve inconsistent rubric interpretations.

**Week 3 / Controlled trial:** Run the draft-only workflow against the same cases; time preparation and review; test failures and escalation. Record every correction and pause on critical defects.

**Week 4 / Decide:** Compare metrics using the workbook; review evidence, limitations and maintenance cost. Owner signs revise, stop or request a separately authorized controlled next step.

**Ongoing ownership:** Assign source updates, access changes, incident response, user feedback and periodic re-evaluation. Reassess scope whenever inputs, tools, audience or consequences change.

## Evidence & handoff

Retain proof without retaining sensitive data.

**Comparable baseline:** Record sample, completion rule, paired timings and exclusions. Evidence requirement: measured-baseline.

**Reviewer rubric:** Define correct, incomplete and unsafe output; document corrections and unresolved cases. Evidence requirement: acceptance-rubric.

**Sources & permission:** Log source owner, version, approved access and freshness rule. Evidence requirement: source-and-permission.

**Exceptions & review:** Record stop triggers, reviewer, disposition and manual recovery. Evidence requirements: exception-and-escalation and human-review.

**Maintenance:** Record named owner, update schedule and incident procedure. Evidence requirement: ongoing-ownership. Keep the planning brief separate from the existing schema-validated implementation brief.

**Next steps:** Load the funding preparation template in Discovery; use Distribution for access controls, Value for capacity assumptions and Business case for the validated portable implementation brief. No assessment result grants permission.

## Decision record

- Reviewed pairs: ____
- Time improvement: ____
- Correction rate: ____
- Baseline / assisted missing-information rates: ____
- Critical failures: ____
- Owner disposition and evidence: ____
- Separate authorization for any next step: ____

## Sources

https://capabilitylab.vercel.app/playbooks/#funding-preparation

https://capabilitylab.vercel.app/discover/?templateId=application-preparation-assistant

https://capabilitylab.vercel.app/distribution/

https://capabilitylab.vercel.app/value/

https://capabilitylab.vercel.app/business-case/

https://capabilitylab.vercel.app/data/success-metrics.registry.json

https://capabilitylab.vercel.app/data/evidence-requirements.json

Baseline: 2524d85d6ccf257eb0e3abd18a47bfbe6352f10b
