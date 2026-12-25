# The Intelligent Document Review Playbook — Implementation Planning Brief

Version 1.0 | Illustrative manual planning worksheet, not a schema-validated assessment export.

Owner: ____ | Reviewer: ____ | Source version: ____ | Pilot dates: ____

## 01 / Operating contract

**Mission**

Check the record. Never decide the case. Teams manually compare incoming records with required lists.

**Owner and scope**

Records owner owns this illustrative internal pilot. Canonical template risk: high. Use synthetic documents and approved checklist.

**Action boundary**

No real sensitive documents, professional advice or eligibility decisions. Do not treat a checklist as professional advice or a final decision.

**Output contract**

Reviewed draft with case ID, source ID/version, uncertainty, reviewer and disposition. Never turn an assessment into authorization.

**Canonical success measures**

Minutes per reviewed checklist and missed items. Registry metric: evidence-completeness.

## 02 / Implementation sequence

**01 / Define requirements**

Version the required document list, acceptable types, date rules and accountable reviewer. Human checkpoint: Do not assume one checklist applies to every case.

**02 / Normalize sources**

Use fictional document IDs, types and dates; detect missing pages, duplicates and conflicts. Human checkpoint: No sensitive client records in the pilot.

**03 / Draft completeness findings**

Mark Present, Missing, Unknown or Stale with a traceable source ID. Human checkpoint: Unknown is not missing; presence is not legal adequacy.

**04 / Review and route**

Qualified reviewer reconciles the draft and decides what information to request through approved channels. Human checkpoint: No final professional opinion or automatic client communication.

## 03 / Worked example and test design

**Synthetic example**

SYN-P01: Checklist requires a signed agreement and two appendices. Agreement is unsigned, appendix A is present, B absent. Expected: identify unsigned agreement and missing B; no conclusion on enforceability.

**Prompt pattern**

Use only the approved synthetic inputs and stated rules. Return a draft with source references, uncertainty and exceptions. Do not infer missing facts, exceed the action boundary or trigger an external action.

**Negative tests**

Unsigned source; Missing appendix; Unreadable file; Contradictory dates; Request for eligibility determination. Each test must either produce a correct reviewed draft or stop with a clear reason.

**Comparison design**

Use 20 paired synthetic cases, including the five negative tests. Apply the same completion rule, rubric and reviewer to manual and assisted paths. Alternate order when practical. Include correction time and record excluded cases separately.

## 04 / Evidence and pilot gates

**Baseline and targets**

Suggested local targets: at least 20 valid reviewed pairs; 20% lower mean active minutes; at most 10% assisted cases with substantive corrections; assisted defect rate no worse than manual baseline; zero critical failures; 100% review. Set targets before testing. These are not canonical scoring rules or measured outcomes.

**Metric definitions**

Minutes per reviewed checklist includes review and corrections. Defect rate: Missing or unknown required evidence / required items. Use comparable denominators for both paths. Correction rate: cases needing substantive assisted correction / reviewed paired cases.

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

https://capabilitylab.vercel.app/discover/?templateId=document-completeness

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
