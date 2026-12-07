# PHANTOM X implementation plan

## Scope
PHANTOM X is an authorized security investigation workspace. This first release focuses on usable analyst flows: dashboard overview, safe quick-scan intake, phishing analysis, evidence/log analysis, attack story mapping, report drafting, and mentor guidance. Live network scanning and external reputation/NVD/MITRE connectors are represented as explicit configuration states rather than fabricated results.

## Architecture
- `client/src/pages/Home.tsx`: single responsive workspace shell with view routing, local investigation state, charts, forms, evidence workflows, and report export.
- `client/src/App.tsx`: route entry and dark theme.
- `client/src/index.css`: enterprise SOC visual system, responsive layout, cards, tables, graph styling, and motion.
- `public/manus-routes.json`: route manifest.
- Existing Express/tRPC/Drizzle starter remains available for adding authenticated persistence and external integrations in a follow-up pass.

## Design
- **Design movement:** restrained cyber-operations console / premium enterprise SOC.
- **Core principles:** high information density without noise; evidence before assertion; clear separation of live, demo, and unconfigured data; progressive disclosure through focused panels.
- **Color philosophy:** near-black graphite keeps attention on evidence; cyan is reserved for active/verified signals, violet for intelligence/AI, amber and red for severity. Glow is used only as a small state cue.
- **Layout paradigm:** persistent analyst rail + wide command canvas, with a compact top status strip and asymmetric dashboard panels rather than a centered marketing grid.
- **Signature elements:** scanline grid backdrop, purple-to-cyan status rail, compact severity chips, and an attack-path evidence canvas.
- **Interaction philosophy:** every action changes visible state; safe actions are direct, risky actions require scope/authorization acknowledgment; empty and unconfigured states explain the next step.
- **Animation:** short ease-out transitions, subtle pulse only for live status, no perpetual decorative motion.
- **Typography:** Inter for utility text and Space Grotesk for brand/headings, with mono labels for IDs, timestamps, and evidence.
- **Brand essence:** an evidence-first cyber analyst for ethical researchers who need signal, context, and defensible next actions. Precise, vigilant, grounded.
- **Brand voice:** concise and operational: “Scope first. Signal second.” / “No confirmed intrusion without evidence.”
- **Wordmark:** PHANTOM X with a split-chevron mark suggesting a signal crossing a perimeter.
- **Signature brand color:** electric violet `#8b5cf6`, used sparingly against cyan and graphite.

## Delivery assumptions
Demo fixtures are clearly marked as demo data. Scan intake validates authorization language and rejects blank or obviously unsafe scope text. Browser-local state powers the MVP interactions while the prepared backend/database can be connected to live integrations and user persistence next.
