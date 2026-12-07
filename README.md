# PHANTOM X

> See the threats before they see you.

PHANTOM X is a free, evidence-first cybersecurity intelligence workspace for authorized security research, threat analysis, phishing detection, digital evidence review, attack mapping, reporting, and cybersecurity education.

The interface is designed like a focused SOC analyst console: dark graphite surfaces, restrained neon accents, operational status signals, charts, timelines, and clear distinctions between demo data and configured live integrations.

## What it includes

- **Command Center** — security scan totals, discovered assets, finding severity distribution, risk score, scan history, charts, and recent activity.
- **Smart Recon** — authorized domain/IP intake with scope confirmation, scan queue state, asset inventory, and integration readiness indicators.
- **AI Threat Detective** — finding explanations, technical evidence, severity context, and remediation guidance.
- **Phishing Hunter** — safe URL and email-text analysis without executing uploaded files.
- **Digital Evidence Analyzer** — log intake, suspicious authentication pattern detection, and investigation timelines.
- **Attack Story Mapper** — evidence-linked attack-flow visualization with MITRE ATT&CK tactic context and confidence notes.
- **Report Studio** — executive summary drafting and text export for investigation reports.
- **Cyber Mentor** — contextual, educational guidance based on the selected investigation.

All current workflows are free to access. The application clearly labels demo fixtures and unconfigured connectors instead of presenting simulated results as live intelligence.

## Safety boundaries

PHANTOM X is intended for security work performed with authorization. The Smart Recon flow requires an explicit scope confirmation before a scan can be queued. Uploaded files are treated as text evidence and are not automatically executed. Attack stories are presented as hypotheses unless the evidence supports a stronger conclusion.

Live integrations should be connected through the backend only. Do not put API keys in frontend code, do not scan assets outside the approved scope, and do not treat a UI state as proof of compromise or remediation.

## Technology

- React and TypeScript
- Vite and Tailwind CSS
- Express and tRPC
- Drizzle ORM with the managed database starter
- Recharts for operational charts
- Lucide React icons
- Wouter routing

The project is prepared for future backend integrations such as Nmap, NVD, MITRE ATT&CK data, reputation providers, and an LLM analysis service. Those connectors are intentionally not claimed as live until configured with server-side credentials and validation.

## Local development

```bash
pnpm install
pnpm dev
```

The development server uses port `3000` by default and honors the `PORT` environment variable.

Useful commands:

```bash
pnpm check       # TypeScript validation
pnpm build       # Production build
pnpm start       # Serve the production bundle
pnpm test        # Run tests
pnpm db:migrate  # Apply checked-in database migrations
```

## Project structure

- `client/src/pages/Home.tsx` — PHANTOM X workspace, views, stateful workflows, charts, and dialogs.
- `client/src/index.css` — visual system and responsive SOC layout.
- `client/src/App.tsx` — application shell, routing, and theme provider.
- `server/` — Express/tRPC backend starter and platform services.
- `drizzle/` — database schema and migrations.
- `plan.md` — implementation and design direction.
- `TODO.md` — delivered and planned product outcomes.

## Current status

The current release is a functional frontend-first MVP with safe local workflow state and explicit integration states. The prepared server and database foundation can support authenticated persistence, live scanner jobs, connector secrets, audit events, and durable report records in future iterations.

## License

This project is currently maintained as a private repository. Add a license before public redistribution.
