# UX Doctor

UX Doctor is a Manifest V3 Chrome side-panel prototype for evidence-based local accessibility checks. It inspects rendered DOM facts and exports JSON. It does not claim that automated findings replace manual testing.

## Architecture

```mermaid
flowchart LR
  UI[Side panel] --> SW[MV3 service worker]
  SW -->|activeTab scripting| DOM[Current page DOM]
  DOM --> Checks[Local checks and evidence]
  Checks --> UI
  UI -->|JSON download| Report[Audit report]
  UI -. user-confirmed sanitized evidence .-> API[Local Claude backend]
  API --> Claude[Anthropic Messages API]
```

## Setup

Requirements: Node.js and npm. Run `npm install`, `npm run dev` for development, or `npm run build` for production. In Chrome, open `chrome://extensions`, enable Developer mode, and choose **Load unpacked** with the `dist` folder. Press the extension action to open the side panel and analyze the active tab.

Run checks with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

The optional backend runs with `node backend/server.mjs` after setting `ANTHROPIC_API_KEY` from a private environment variable. Never put a real key in source control. Copy `.env.example` only as a variable reference; the current Node server does not load `.env` automatically.

## Implemented checks

The current injected scan checks missing image `alt`, form controls lacking common label/name relationships, interactive targets under 24×24 CSS pixels, missing/invalid `html lang`, and computed foreground/background contrast below 4.5:1 for eligible text. Contrast skips transparent/layered backgrounds and large-text threshold handling is not yet complete. Target-size exceptions and spacing are not evaluated. The extension currently does **not** run axe-core, so WCAG rule coverage is incomplete.

Every emitted finding includes a selector, rule ID, observed evidence, severity, explanation and recommendation. Selectors with duplicate IDs and complex shadow DOM require review. This should be understood as a prototype.

## Norman analysis and privacy

The localhost backend requests scores and evidence for Visibility, Feedback, Constraints, Mapping, Consistency and Affordance at temperature 0. It validates JSON shape and checks selectors and cited text against submitted sanitized elements. It cannot prove interaction behavior from a static snapshot. The panel is not yet integrated with this endpoint. No form values or keyboard events are collected by the extension code. Do not send sensitive or authenticated pages; sensitive page detection and explicit confirmation are not yet implemented in the extension UI. The backend rejects explicitly marked sensitive requests and requires `confirmed: true`.

## Scoring and reports

The deterministic score is `max(0, 100 - (20×Critical + 12×High + 6×Medium + 2×Low))`. The interpretive score is the arithmetic mean of the six validated principle scores. When all six are available, combined score is `0.70×deterministic + 0.30×interpretive`, rounded to an integer. If LLM results are unavailable, the combined score falls back to the deterministic score and explicitly indicates that no blend occurred. JSON export contains page URL/title/time/language, findings and scoring. No real public-site reports are included because live browser audits could not be conducted in this environment.

## Validation status

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for a complete checklist and actual verification status. No websites, screen readers, Claude calls, consistency runs, or hallucination metrics are claimed. Reports folder is intentionally empty rather than populated with invented data.

### Manual protocol (pending)

Load the extension in Chrome, open a public page, audit, then navigate with Tab/Shift+Tab and activate controls using Enter/Space. With NVDA available, repeat and compare announcements to the report. Record page URL, manual issue, extension match, false positive/miss, and explanation. Do not test or transmit authenticated/personal pages.

### Reflection

AI assistance helped scaffold the first pass, but its initial implementation overstated completeness: the service worker only returned page metadata while a richer analyzer sat unused. Comparing the worker, shared code, and build output exposed this mismatch, along with an unused import that failed type checking. The revised worker performs real DOM checks and reports limitations. The key lesson is that UX findings need traceable observations and that a successful build alone does not establish assignment completion. No external LLM findings were accepted during this work.

## Demo recording script (3–5 minutes)

1. (30 sec) Introduce UX Doctor and explain evidence-first findings.
2. (45 sec) Load unpacked extension and open a public page.
3. (60 sec) Run a local audit; inspect selectors, measurements, and limitations.
4. (30 sec) Export JSON and show its evidence fields.
5. (45 sec) Explain optional localhost Claude backend and privacy gate limitations.
6. (30 sec) Show project status and remaining manual validation. Recording checklist: Chrome visible; use a public non-sensitive page; show actual report; avoid displaying secrets; confirm exported JSON; mark recording pending until captured.
