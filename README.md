# UX Doctor

UX Doctor is a Manifest V3 Chrome extension prototype for evidence-based accessibility and user-experience review. It runs local checks against the active page, presents findings with DOM selectors and observed evidence, and can export a JSON report. An optional local backend provides an interface for Claude-based review of Don Norman’s six UX principles.

## Problem and objectives

Accessibility and usability reviews can be difficult to reproduce when findings are subjective or disconnected from the interface. UX Doctor is designed to make automated observations traceable to page elements, distinguish local checks from interpretive analysis, and provide actionable corrections. Automated results are indicators for review; they do not replace expert accessibility testing.

## Features

- Chrome Manifest V3 side panel and service worker.
- Local inspection of the active tab, subject to Chrome page access restrictions.
- Findings with selectors, rule identifiers, severity, evidence, explanations, and recommendations.
- Clickable finding rows that attempt to scroll to and outline the matching element.
- JSON report download.
- Optional, user-initiated request to a localhost Claude backend, with principle-score validation and a deterministic-only fallback when interpretive results are unavailable.

## Architecture

```mermaid
flowchart LR
  Panel[Chrome side panel] --> Worker[MV3 service worker]
  Worker -->|activeTab scripting| Page[Active page DOM]
  Page --> Checks[Local deterministic checks]
  Checks --> Panel
  Panel -->|click finding| Page
  Panel -->|JSON download| Report[Report file]
  Panel -. consented structural snapshot .-> Backend[Local Node backend]
  Backend -->|API key from process environment| Claude[Anthropic Messages API]
  Claude --> Backend
  Backend -->|validated principles and findings| Panel
```

The extension code is under `src/`; the optional backend is `backend/server.mjs`. No database or hosted application service is used.

## Technologies

- TypeScript, Vite, and CRXJS for the extension build.
- Chrome Extension Manifest V3 APIs (`sidePanel`, `activeTab`, `scripting`).
- Node.js built-in HTTP server and `fetch` for the optional backend.
- Node’s built-in test runner for unit tests.

The current implementation does not include axe-core. It therefore does not provide a complete WCAG 2.2 AA ruleset.

## Installation and setup

Use a Node.js installation compatible with the Vite version in `package.json` and npm.

```sh
npm install
npm run build
```

The production extension output is `dist/`. To run the development build process, use `npm run dev`.

### Optional Claude backend

Set `ANTHROPIC_API_KEY` in the backend process environment and start the server:

```sh
node backend/server.mjs
```

The server listens on `127.0.0.1` (port `8787` by default). `.env.example` documents variable names only; the server does not load `.env` automatically. Keep the actual key outside source control. The endpoint returns an unavailable response when the key is not configured.

## Loading and using the extension

1. Build the project with `npm run build`.
2. In Chrome, open `chrome://extensions`, enable Developer mode, and select **Load unpacked**.
3. Choose this repository’s `dist/` directory.
4. Open a page that Chrome permits extensions to inspect and open UX Doctor from the extension action to display its side panel.
5. Select **Analyze Current Page**. Select a finding to attempt element navigation/highlighting, or export the report as JSON.

Chrome internal pages and other restricted pages may reject inspection. Runtime behavior should be verified against the particular Chrome build and page.

## Deterministic checks

The current injected scan contains five local checks:

| Check | Observation |
|---|---|
| Image alternative text | Finds image elements without an `alt` attribute. |
| Form naming | Checks common label associations and ARIA naming attributes on form controls. |
| Target dimensions | Reports selected interactive elements rendered under 24×24 CSS pixels. |
| Document language | Checks for a missing or syntactically invalid `html[lang]` value. |
| Text contrast | Estimates contrast from computed foreground and background colors for eligible text. |

The contrast check skips transparent or layered backgrounds and does not fully implement large-text thresholds. Target-size spacing exceptions are not evaluated. These heuristics do not constitute comprehensive WCAG conformance testing. axe-core is not installed or bundled in the current repository.

## Don Norman principles and interpretive analysis

The optional backend prompt requests scores and evidence for Visibility, Feedback, Constraints, Mapping, Consistency, and Affordance. It expects structured JSON, then validates the six principle names and score ranges in the extension before using the returned score set. The backend also compares cited selectors and evidence against its submitted structural snapshot. Static page structure cannot establish many dynamic behaviors; interpretive claims require human review.

Live Claude responses have not been verified in this repository’s documented test runs. The integration requires network access and a valid key. API errors leave the deterministic report available.

## Scoring

The deterministic score is calculated as:

```text
max(0, 100 − (20 × Critical + 12 × High + 6 × Medium + 2 × Low))
```

The interpretive score is the arithmetic mean of the six validated principle scores. If both scores are available, the combined score is:

```text
round(0.70 × deterministic score + 0.30 × interpretive score)
```

If interpretive results are unavailable or invalid, the combined score falls back to the deterministic score and does not apply the 70/30 blend. The exact formula and component scores are included in the report UI state when available.

## Findings and evidence

Each deterministic finding contains a generated identifier, title, category, source, CSS selector, evidence description, rule identifier, severity, explanation, and recommendation; measured values are provided where relevant. Severity levels are Critical, High, Medium, and Low. Selecting a displayed finding performs a selector lookup in the active tab, scrolls the element into view, and applies an outline. This behavior is implemented but has not been verified in an interactive Chrome session in the available environment. Selector generation and matching can be ambiguous for duplicate IDs, shadow DOM, and complex documents.

## Privacy and security

The deterministic scanner does not register keyboard listeners and does not read form control values. The optional panel flow requires an explicit checkbox before sending a structural snapshot to the localhost backend. The snapshot is built from selected headings, navigation, buttons, links, and landmark elements; text is truncated and common email/long-number patterns are masked. The backend requires `confirmed: true`, rejects requests explicitly marked sensitive, limits request size and item count, and reads the API key from the process environment rather than extension source.

Sensitive-page detection remains heuristic and is not a guarantee that a page is non-sensitive. The current panel blocks some URL/evidence terms but does not provide reliable authentication-state detection. Do not submit authenticated, personal, financial, health, or otherwise sensitive pages for external analysis. The backend binds to loopback and does not log the key or request body. These safeguards reduce exposure but do not replace careful user review of the data being sent.

## Tests and validation

Run the project checks with:

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The current unit tests execute the scoring module and cover weighted scoring, deterministic fallback, invalid/incomplete principle responses, and basic report mechanics. They do not exercise a real Chrome extension session, live API calls, axe-core, or real public-site audits. The latest recorded local run is documented in [PROJECT_STATUS.md](PROJECT_STATUS.md). No three-run Claude consistency or hallucination metric is claimed.

## Website analysis reports

No website report files were present in `reports/` when this documentation was reviewed. Consequently, this repository currently contains no verifiable healthcare, Turkish e-commerce, or public-service analysis report to link here. No audit findings or URLs are inferred or invented. When present, JSON reports should be stored in `reports/` and linked here with their tested URL and analysis date.

## Limitations

- axe-core and comprehensive WCAG 2.2 AA coverage are absent.
- Contrast, target size, labels, and language checks are heuristic and have known limitations described above.
- Chrome runtime behavior, public-site audits, and element highlighting have not been verified interactively in the recorded environment.
- External Claude analysis requires working network access and a configured key; live responses and three-run consistency are unverified.
- Manual keyboard and screen-reader comparison, healthcare scenario evaluations, and demo recording require separate evidence and are not represented as completed here.
