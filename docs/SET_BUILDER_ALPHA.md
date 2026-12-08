# SET BUILDER alpha 0.3
Development branch only. No publication, catalogue link added in development branch, no sitemap update. Page deliberately noindex.
## Source-based design
Void #000000; panels #131311; ink #F2EFE8; muted #B4AEA2; tally #FF5B3A; 12px panels, 44px minimum touch controls, functional colors for signal/power/mechanical/control/data with text labels. Local CSS only, system sans and monospace, no copied competitor UI. Desktop three-column, tablet two-column, mobile single-column, short landscape compact header. Graph is generated SVG with zoom buttons and scroll, accessible list. Not a full interactive CAD editor yet. Browser/device testing pending.
## Research decisions
- Open Shot Designer (https://github.com/koosoli/OpenShotDesigner): README and GPL-3.0-or-later license read. Use product-level ideas (single project data, scene/gear/person reuse), not source code, assets or layout. 
- Rig Designer https://www.rigdesigner.com/ — model-based compatibility; generic first, exact verified catalog later.
- Rentman https://rentman.io/ — kits, resource allocation and rental confirmation.
- WireViz https://github.com/wireviz/WireViz — logical connectors and generated BOM as inspiration.
- FilmBuilder https://filmbuilder.app/ and ShotPlots https://shotplots.com/ — future floor-plan and lighting UX.
- React Flow, Cytoscape.js, ELK.js — candidates for richer graph UI, not installed. KiCad — inspiration for conflict diagnostics.
No third-party source or runtime libraries included. No claim of uniqueness, no market validation.
## Profile
Namespace pobubnim-set-builder-profile-v1 distinct from active project pobubnim-set-builder-v1. Inventory: category, user-entered model, own/rental/other, qty, supplier, rate, notes. No personal credentials or account. Presets deep-copy setup configuration including model assignment snapshots. Project archive explicit save/update, no accidental overwrite on load/import without confirmation. Export/import separate JSON files. Candidate model by category only, exact compatibility unverified. Profile allocations count concurrent setups by shift and warn about missing own quantities, stale/deleted items and rental confirmation. Generic BOM stock and price are manually entered; profile prices not automatically mapped to generic BOM. 
## Run and test
Open instrumenty/komplektovshchik-proekta.html in a local static server from this branch. Run node tools/test_set_builder.js. Pure engine/profile tests and simulated DOM rendering run from branch source; not a browser test. The current graph is a logical dependency overview, not wiring documentation or approved load/safety plan. 
## Gaps before beta
Verified model catalogue with sources/revisions and real ports; graph editing, typed edge validation and layout; electrical load checks, light/grip mechanical verification; alternative solver, scene/shift binding, resource-level scheduling, combined budget and PDF schemes; persistent calculations, backup recovery/undo; responsive and real browser accessibility tests. Profile presets store configuration and model snapshots, not manually authored connections yet. No cloud or cross-device sync. No live booking.

## Alpha 0.3
Standalone page linked from instrumenty/index.html in the plan section. Existing production main unchanged. Page stays noindex until acceptance. Header back link, catalogue tab, responsive cards, status design, searchable equipment list (change/submit field), exact model selection per node, persistent model IDs in setups/presets, import to owned/rental profile, partial matching of mount/battery/video/audio/radio/modifier interfaces. No rental availability assumed. 19 catalogue records; all partial, source URL and checked date on each. Original Pocket 6K archived manufacturer PDF on mirror: text extracted, screenshot retrieval failed; no electrical wiring inferred. Distinct original/G2/Pro. No complete per-port electrical specifications, no validated power routing or stand load. 21 checks against 16-record build passed in JS/simulated DOM; three records added subsequently, final regression to run on final source. No actual browser acceptance. 
