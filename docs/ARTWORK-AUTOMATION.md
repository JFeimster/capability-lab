# Capital Stack artwork automation

Requires Git, Node 22, Python 3.10+ with Pillow and WebP support (`python -m pip install Pillow` if absent). No server dependency or paid service. Run from Capability Lab root; both repositories must be checked out on main with expected origins. Save approved PNGs in `artwork/inbox/` named exactly after the Distilled Funding Tools slug, optionally `-v02`. Remove processed inputs after success (masters remain in `artwork/masters/`); do not leave old versions alongside replacements. Use only approved public artwork.

- `./Process-Artwork.ps1 -Plan`: read only, validates and computes prospective WebP size.
- `-Process`: writes local artwork and registry, archives masters; no external writes.
- `-Sync`: updates local consumer metadata and generated registry, not a release. For release, consumer must start clean; use Release directly instead of Sync when publishing.
- `-Release`: checks remote heads, processes assets, validates and commits scoped files, pushes Capability Lab, verifies live WebP bytes, then updates and pushes consumer. If canonical deployment is not ready, stops before consumer changes. Once deployment is ready, explicitly invoke Release again. Never force pushes. If any external write fails, diagnose before retry. Existing gates are not edited.
- `-Verify`: checks canonical manifest and live image bytes. Does not verify consumer deployment or page rendering.
- `-Watch`: local processing only; stops on first error. Run in foreground. No scheduled tasks installed.

Existing `source-assets.registry.json` entries are preserved; new entries carry nested `artwork` metadata, joined to kit and resource via exact delivery URLs. `resource-artwork.json` is a generated public projection, not a second writable registry. Consumer metadata uses canonical HTTPS URLs and existing `media` fields; existing package-media publisher is unchanged. No writes to other systems. WebP optimization aims for 250 KB, without upscaling; actual dimensions and hashes are recorded. Alt text is a deterministic resource-name fallback; review before release. Receipt output is console text; no persistent receipt journal in this version.
