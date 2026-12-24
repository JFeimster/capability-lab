# Model and report contract (v1.0.0)

All inputs are supplied by the user or editable illustrative defaults. No external datasets, forecasts or AI inference. `site/data/assessment-model.json` controls field options, ranges, score weights and thresholds. Score thresholds are author-selected (75 high, 50 medium), not empirically calibrated.

## Discovery

Score = sum of each rating / 4 times weight. Frequency 20, impact 30, clarity 20, data readiness 20, ownership 10. Process/data/owner scores below 2 or unresolved human review for moderate/high risk trigger prerequisite remediation. A high-risk workflow remains human-led and draft-only, regardless of numerical score. A strong score means a candidate for a bounded test, not an instruction to deploy.

## Distribution

Private prototype by default. Validation, data classification and tested access control are mandatory; consequential or uncertain actions require explicit oversight. Internal goals can remain restricted. External goals additionally require demand, separated scopes, support and platform/account review. Failure to meet any gate prevents public candidacy. Controlled pilot means a proposed next phase, not authorization. Even a public candidate is at stage 4, not automatically approved or published. Five stages follow the source article.

## Value

Annual recovered hours = users × net minutes saved/day ÷ 60 × working days × realization/100.
Annual gross capacity value = hours × hourly value; annual net value = gross minus 12 × monthly cost. First-year net = annual net minus setup. ROI = first-year net / (annual cost + setup) × 100; undefined at zero costs. Value-based payback = setup / (annual net / 12) if annual net is positive, else not reached. Break-even minutes/user/day is based on first-year cost, labor value, realization and working days; undefined when denominator is zero.

Strategic weighted score: economics 25, evidence 20, differentiation 20, feasibility 15, maintenance 10, internal adoption/external demand 10. Economics maps no benefit to 0, negative first-year net to 1, equal benefit/cost to 2, positive benefit/cost under 2 to 3, and benefit/cost at least 2 (or positive benefit with zero cost) to 4. Low evidence, feasibility or owner readiness, and negative first-year modeled net trigger validation/narrowing even when total score is high. Nonfinancial value may justify a pilot, but must be documented separately. No speculative revenue is monetized by the engine.

## Consolidated case

Includes the three independent results, a combined flag list, incompatible assumptions, next action and technical resource links. Inconsistency is flagged rather than silently reconciled. User controls all underlying estimates.

## Portable schema

```
{
  "schemaVersion": "1.0.0",
  "modelVersion": "1.0.0",
  "kind": "capability-lab-report",
  "section": "discover | distribution | value | business-case",
  "generatedAt": "ISO timestamp",
  "sourceUrls": ["..."],
  "inputs": { "discover": {}, "distribution": {}, "value": {} },
  "result": {},
  "limitations": []
}
```

A module report has only its module input. The consolidated report includes all three. Imports validate known fields and bounds, discard cached results and reject unknown schema versions or mismatched sections. Text is not executed or inserted as HTML. Use export and manual copy into StackLab; no StackLab workspace-native artifact is emitted.
