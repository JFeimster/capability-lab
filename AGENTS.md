# Capability Lab agent guidance

## Project scope

Capability Lab is a static business capability planning toolkit. The public site lives in `site/`. Keep assessment inputs in the browser and preserve the manual handoff to StackLab. Scores and capacity values are planning estimates. Avoid claims of guaranteed savings, eligibility or approval.

## Development

Use Node.js 22 or later. Run `npm run check` to test the engine, validate the site and build `dist/`. Run `npm start` for the loopback preview. Use `npm ci` to install the pinned development dependencies for schema and browser tests.

- `npm run test:schema` checks exported reports against the published schema and runtime importer.
- `npx playwright install chromium` installs the browser for `npm run test:browser`.
- `node scripts/smoke.mjs` checks local routes and HTTP headers.

Choose checks proportional to the change. CI runs all of these checks on pushes and pull requests.

## Source conventions

- Reuse `site/assets/js/engine.mjs` and `phase02.mjs` for calculations and validation. Keep UI code in the existing modules.
- Keep registries in `site/data/` consistent with their consumers. Preserve IDs and report compatibility. Review `docs/REGISTRY-MAINTENANCE.md` when changing registry data.
- Follow the Capital Stack styles in `site/assets/css/core.css`. Use semantic HTML, labeled controls, visible focus and responsive layouts.
- Preserve the content security policy in `vercel.json`. Use external scripts and styles from the site origin. Render user text with DOM text APIs.
- Use synthetic or redacted examples. Keep credentials, private documents and customer information out of public files and fixtures.
- When adding a route, update navigation, canonical metadata, `site/sitemap.xml`, `scripts/validate.mjs` and `scripts/smoke.mjs` as appropriate.

## Git and releases

Check the Git root, branch, remote and working tree before editing. Preserve unrelated changes. Commit only the files in scope when the user authorizes a commit.

For an explicitly authorized release, run the necessary checks, integrate the scoped changes into `main` and push through the existing Git deployment pipeline. Respect branch protections and required reviews. Production Git deployments are configured in `vercel.json`. Report the commit SHA, check results and integration status. Avoid redundant deployments and polling unless the user requests release verification.

## References

See `README.md` for setup, `docs/MODEL.md` for scoring, `docs/PHASE-02-QA.md` for verification evidence and `docs/SOURCE-REFERENCES.md` for asset provenance.
