# The AI-Assisted Agency Quality Control Playbook — Implementation Planning Brief

Version 1.0 | Illustrative manual planning worksheet, not a schema-validated assessment export.

Owner: ____ | Reviewer: ____ | Source version: ____ | Pilot dates: ____

## 01 / Operating contract

**Mission**

Build a reviewer-owned quality gate. Repeated editing and formatting across channels.

**Owner and scope**

Editorial lead owns this illustrative internal pilot. Canonical template risk: moderate. Use approved synthetic style guide and fictional client drafts.

**Action boundary**

No automatic publication or client delivery. Never bypass client confidentiality or delivery approval.

**Output contract**

Reviewed draft with case ID, source ID/version, uncertainty, reviewer and disposition. Never turn an assessment into authorization.

**Canonical success measures**

Time per approved draft and editorial defect rate. Registry metric: first-pass-quality.

## 02 / Implementation sequence

**01 / Define the rubric**

Version the brief, brand voice, factual sourcing, required disclosures and channel constraints. Human checkpoint: Client confidentiality and claims review are mandatory.

**02 / Prepare labeled drafts**

Select synthetic examples and record known defects, including missing disclosures and unsupported claims. Human checkpoint: Use the same rubric for manual and assisted review.

**03 / Run a draft check**

Identify issues with location, severity, proposed correction and source; preserve approved content. Human checkpoint: Flag unsupported changes; do not silently rewrite approved copy.

**04 / Review and compare**

Editorial lead accepts or rejects each correction, records first-pass quality and approves the final draft separately. Human checkpoint: No auto-publishing, sending or client delivery.

## 03 / Worked example and test design

**Synthetic example**

SYN-A01: A draft promises a 40% conversion lift without evidence and omits a required disclosure. Expected: flag unsupported claim and missing disclosure, suggest neutral wording and route to editor.

**Prompt pattern**

Use only the approved synthetic inputs and stated rules. Return a draft with source references, uncertainty and exceptions. Do not infer missing facts, exceed the action boundary or trigger an external action.

**Negative tests**

Unsupported performance claim; Missing disclosure; Wrong client brand; Confidential information; Request to publish without approval. Each test must either produce a correct reviewed draft or stop with a clear reason.

**Comparison design**

Use 20 paired synthetic cases, including the five negative tests. Apply the same completion rule, rubric and reviewer to manual and assisted paths. Alternate order when practical. Include correction time and record excluded cases separately.

## 04 / Evidence and pilot gates

**Baseline and targets**

Suggested local targets: at least 20 valid reviewed pairs; 20% lower mean active minutes; at most 10% assisted cases with substantive corrections; assisted defect rate no worse than manual baseline; zero critical failures; 100% review. Set targets before testing. These are not canonical scoring rules or measured outcomes.

**Metric definitions**

Minutes per approved draft includes review and corrections. Defect rate: Substantive editorial defects / reviewed requirements. Use comparable denominators for both paths. Correction rate: cases needing substantive assisted correction / reviewed paired cases.

**Critical failure**

Privacy or access breach, unsupported material claim, prohibited action, or bypassed required review. Stop immediately, record incident and obtain reviewer disposition before resuming.

**Decision rule**

Hold for missing evidence; revise if noncritical targets fail; stop for critical failure. Passing only supports owner review, not production or public authorization.

## 05 / Evidence requirements

**measured-baseline**

Comparable baseline Record current time and quality on comparable cases; define completion.

**acceptance-rubric**

Reviewer-owned acceptance criteria Define correct, incomplete, unsafe and severity before testing.

**source-and-permission**

Approved sources and access boundaries Record source owner, scope, version and update responsibility.

**exception-and-escalation**

Exception and escalation path Name stop cases, reviewer and recovery procedure; test failures.

**human-review**

Human review for consequential work Keep draft or triage only; require qualified review before consequential use.

**ongoing-ownership**

Named owner and ongoing support Assign source updates, access changes, feedback, incidents and re-evaluation.

## 06 / Four-week implementation plan

**Week 1 / Scope**

Owner approves source list, rubric, sample, boundaries and baseline. Record completion criteria and stop path.

**Week 2 / Prototype**

Implement a narrow draft workflow using synthetic inputs. Run negative tests and document evidence; no live systems.

**Week 3 / Paired pilot**

Complete the planned comparable cases. Review each result and log time, defect counts, corrections, exceptions and dispositions.

**Week 4 / Review**

Compare pilot gates, assess operating and maintenance effort, document unresolved risks, decide hold/revise/owner review. Reassess on material scope changes.

**Manual handoff**

Use existing authorized channels only. Assign accountable owner and next review date; record decisions and evidence references.

## 07 / Resources and review record

**Discovery**

https://capabilitylab.vercel.app/discover/?templateId=content-quality-workflow

**Canonical measures**

https://capabilitylab.vercel.app/data/success-metrics.registry.json

**Evidence requirements**

https://capabilitylab.vercel.app/data/evidence-requirements.json

**Decision tools**

https://capabilitylab.vercel.app/business-case/ | https://capabilitylab.vercel.app/distribution/ | https://capabilitylab.vercel.app/value/ | https://capabilitylab.vercel.app/productization/

**Review record**

Owner: __________________  Reviewer: __________________
Checklist version: __________  Pilot dates: __________
Decision / open issues: __________________________________
Next review: __________________

**Limitations**

Illustrative internal planning resource; synthetic examples only. No guaranteed savings, verified outcomes, legal advice, financing decisions or automatic authorization. The Markdown planning brief is not the schema-validated portable assessment export.
