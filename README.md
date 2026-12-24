# UX Doctor

UX Doctor is a Manifest V3 Chrome extension prototype for evidence-oriented accessibility and user-experience review. It runs local DOM checks on the active page, presents findings with selectors and observed evidence, supports JSON export, and provides an optional localhost integration for Claude analysis of Don Norman’s six UX principles.

## Objectives

UX Doctor aims to make automated review more reproducible by tying each reported issue to an observed page element or documented page condition. It separates deterministic checks from interpretive analysis and gives practical correction guidance. Automated output is not a substitute for manual accessibility evaluation.

## Architecture and technology

```mermaid
flowchart LR
  Panel[Chrome side panel] --> Worker[MV3 service worker]
  Worker -->|activeTab scripting| DOM[Active page DOM]
  DOM --> Audit[Local deterministic checks]
  Audit --> Panel
  Panel -->|finding selection| DOM
  Panel --> Export[JSON report download]
  Panel -. user consent .-> Local[Loopback Node backend]
  Local --> Anthropic[Anthropic Messages API]
  Anthropic --> Local
  Local -->|validated evidence and scores| Panel
```

The extension uses TypeScript, Vite, CRXJS, and Chrome Extension APIs. The optional backend uses Node.js built-in HTTP and `fetch`. Unit tests use Node’s built-in test runner. Source is organized under `src/background`, `src/panel`, and `src/shared`; the backend is in `backend/`.

## Installation and use

```sh
npm install
npm run build
```

In Chrome, open `chrome://extensions`, enable Developer mode, select **Load unpacked**, and choose the repository’s `dist/` folder. Open an inspectable webpage and launch UX Doctor from its extension action. **Analyze Current Page** runs local checks; selecting a finding attempts to scroll to and outline its DOM element. **Export JSON report** downloads the current report.

For optional Claude analysis, configure `ANTHROPIC_API_KEY` in the backend process environment and run `node backend/server.mjs`. The server listens on `127.0.0.1:8787` by default. The key is not part of extension source. `.env.example` documents variable names; the server does not load `.env` automatically.

## Deterministic checks

The extension currently implements five local checks:

| Check | Behavior |
|---|---|
| Image alternative text | Reports images without an `alt` attribute. |
| Form control naming | Checks associated labels and common ARIA naming attributes. |
| Interactive target size | Reports selected controls smaller than 24×24 CSS pixels. |
| Page language | Checks for missing or syntactically invalid `html[lang]`. |
| Text contrast | Estimates contrast for eligible text from computed foreground/background colors. |

The scan does not currently bundle axe-core and does not provide comprehensive WCAG 2.2 AA coverage. Contrast analysis skips transparent/layered backgrounds and has incomplete large-text handling. Target-size spacing exceptions are not evaluated.

## Norman analysis and scoring

The backend requests scores from 0 to 100 and evidence-based findings for Visibility, Feedback, Constraints, Mapping, Consistency, and Affordance. The extension validates that all six principles are present and that each score is in range before calculating the interpretive result. The backend requires a selector and non-empty cited text matching the submitted page snapshot; invalid findings are rejected and counted. Static structure cannot verify dynamic behavior.

The deterministic score is:

```text
max(0, 100 − (20×Critical + 12×High + 6×Medium + 2×Low))
```

The interpretive score is the mean of the six principle scores. The combined score is `round(0.70×deterministic + 0.30×interpretive)`. If interpretive output is missing or invalid, the score falls back to the deterministic score without applying the blend.

## Evidence, severity, and reports

Findings include a title, category, analysis source, CSS selector or page scope, evidence, rule/principle, severity, explanation, recommendation, and measured value when relevant. Severity levels are Critical, High, Medium, and Low. Selecting a finding invokes a selector lookup in the active tab, scrolls it into view, and adds an outline; this code path has not been verified in a live Chrome interaction in the recorded environment. Complex documents, duplicate IDs, and shadow DOM can make selectors ambiguous.

Three report structures are present: [healthcare](reports/healthcare.json), [Turkish e-commerce](reports/turkish-ecommerce.json), and [public service](reports/public-service.json). They are explicitly marked `awaiting-source-material`, with no URL, scores, findings, or analysis date. They are templates, not completed website audits; no audit results are inferred.

## Privacy and security

The extension does not register keyboard listeners or read form values. External analysis requires an unchecked-by-default consent box. Before transmission, the extension blocks pages matching conservative URL/content indicators for authentication or sensitive context, excludes form controls from its snapshot, truncates structural text, and masks common email, phone, and long-number patterns. Selected structural text is sent to the loopback backend and then to Anthropic. The backend requires explicit confirmation, validates the submitted schema, limits payload size, binds to loopback, and obtains the API key from its process environment.

Sensitive-page detection and text masking are heuristic, not guarantees. Personal or confidential content may not be reliably recognized; external analysis should not be used on authenticated or sensitive pages. The local deterministic scan remains available when the backend or provider is unavailable.

## Tests and limitations

Run:

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The test suite covers scoring arithmetic and fallback, principle response validation, backend evidence validation, and basic report structure. The recorded suite has 9 passing tests. It does not establish live Chrome behavior, live Claude performance, axe-core coverage, or real-site audit results. Environment and validation details are tracked in [PROJECT_STATUS.md](PROJECT_STATUS.md).

Known limits include the absence of axe-core, heuristic contrast and target-size checks, unverified interactive Chrome behavior, and the lack of completed public-site report evidence in the repository. Chrome internal/restricted pages cannot be inspected with ordinary extension scripting.
