# Registry maintenance

The shipped data lives under `site/data/`. Every file there is public. Use synthetic examples and keep credentials, customer data and private source documents out of these files.

| Registry | What it owns | What to check when editing |
|---|---|---|
| `industry-templates.v2.json` | Industry categories, editable discovery starting points, evidence requirements, action boundaries and handoff references | Keep existing template and industry IDs stable and unique. Use a listed industry and handoff ID, and leave `legacyExampleIndex` unset as `null` unless the template maps to the corresponding entry in `use-cases.json`. Keep templates explicitly illustrative. The Business Case resets distribution to an internal audience with unresolved gates and restores illustrative value defaults when a template loads. |
| `assessment-model.json` | Core field IDs, defaults, options, numeric bounds and scoring configuration | Preserve field IDs and option values used by saved reports. Keep defaults valid and weight groups at 100. Review `engine.mjs` with any rule change because formulas and some gates are implemented in code. |
| `opportunity-model.v1.json` and `productization-model.v1.json` | Phase 02 rating definitions, weights and documented decision rules | Keep weight groups at 100 and ratings on the existing 0–4 scale unless deliberately revising the contract. Check `phase02.mjs` as well as the JSON. Some thresholds and distribution gates are implemented directly in code. Update the behavior fixtures when a rule changes intentionally. |
| `source-assets.registry.json` | Public paths, original filenames, source links and alt text for the registered editorial artwork | Use approved assets and document provenance in `docs/SOURCE-REFERENCES.md` and `docs/source-references.json` where applicable. Verify the asset is under `site/`, its HTML references match and the alt text reflects its use. The registry validation checks file presence. |
| `handoff.registry.json` | Phase 02 manual implementation destinations, source fields and transfer instructions | Keep destination IDs stable and unique. Check `sourceFields` against the current model and use documented HTTPS destinations. Test the target screen and mapping with synthetic inputs before marking a handoff verified. Keep `mode: manual` and `nativeImport: false` unless an explicit integration has shipped. |

The tool directory and embed generator also use `tools.registry.json`, and older pages and engine output contain their own links. If a destination changes, search for the old URL and check each affected surface. For Stack Economics, convert people × working days ÷ 12 to monthly user-days, use minutes per user-day and apply realization once. A reachable URL alone does not confirm that the target accepts the intended inputs.

`example-cases.json` supplies the worked examples page. Keep its IDs unique and stable and its descriptions fictional. The page calculates USD outcomes from the seven Value Scorecard inputs with the shared engine. Adjust the assumptions in the registry and review the rendered outcomes alongside the case's stated limitations and next step.

## IDs and versions

Use stable IDs when editing labels or guidance. Saved v2 reports reference template IDs, which both the importer and `docs/business-case.v2.schema.json` check. If an ID must change or be retired, plan compatibility for old reports and check the schema, registry references and fixtures together. Reordering a legacy example also requires reviewing any `legacyExampleIndex` references.

Keep registry, assessment model and report schema versions distinct. Record material model or registry revisions in the affected data and documentation. Reserve a report schema version change for an intentional contract change with a defined import path. The published v2 schema also describes normalized v1 exports. The runtime additionally checks cross-field rules such as selected opportunity references and discovery consistency.

## Validation before release

Run `npm run check` for the engine, registry and build checks. After `npm ci`, run `npm run test:schema` for portable report compatibility. Use `npm run test:browser` with Chromium installed when changing template selection, opportunity comparison, productization or import/export behavior. See the [README](../README.md) for setup and [Phase 02 QA](PHASE-02-QA.md) for coverage.

When changing sample inputs or claims, check that the result is described as illustrative. State what evidence would support a stronger conclusion and check any changed destination with synthetic data before recording it as verified. A modeled value is a planning estimate. A distribution or funding handoff does not confer eligibility or approval.

The intelligence library registries reference the canonical template, objective and risk IDs. Keep IDs unique and references valid. Run `npm run generate:library` and review generated routes after edits. See [Intelligence library](INTELLIGENCE-LIBRARY.md).

## Knowledge library

`playbooks.registry.json`, `glossary.json` and `release-history.json` are public editorial registries. Keep their static page counterparts synchronized; do not duplicate canonical scoring logic, template definitions or asset ownership. Public schema copies in `site/data/` must match their canonical `docs/` files byte-for-byte. See `docs/KNOWLEDGE-LIBRARY.md`.

### Implementation kit downloads

The optional `implementationKit` property on a playbook in `playbooks.registry.json` owns its public downloadable resources. Preserve the parent playbook ID and use `/downloads/playbooks/<playbook-id>/` paths. Record asset filenames, labels, media types, exact byte lengths and SHA-256 hashes; keep the static playbook section in sync. Verify the asset provenance and keep private or live applicant data out of these public files. The existing validation and HTTP smoke scripts check the registered bytes and links. The funding preparation kit is synthetic, reviewer-controlled planning material, not a validated assessment export or approval engine. The scoped `.gitattributes` preserves the original downloadable bytes across checkouts.

All eight playbooks now use the same six-file implementation kit contract. The 48 downloads remain illustrative, synthetic planning resources, and the existing validators check each file and its section link. The parent download directory Git attributes preserve exact asset bytes; the existing funding preparation-specific attributes remain unchanged. Do not change canonical assessment schemas when editing manual planning resources.
