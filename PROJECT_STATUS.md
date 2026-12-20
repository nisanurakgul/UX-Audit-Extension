# UX Doctor project status

Updated 2026-12-19. Status reflects repository inspection and local checks only.

| Requirement | Status | Evidence / remaining work |
|---|---|---|
| MV3 extension, TypeScript, side panel | Partial | Existing Vite/CRXJS build, panel, active tab injection. |
| Deterministic six checks | Partial | Image alt, labeling, small targets, lang, approximate contrast implemented. axe-core is not installed/integrated; these five local checks are not equivalent to axe/WCAG coverage. |
| Norman six principles | Partial | Backend prompt and parsing for six principles; UI integration and live results pending. |
| Claude backend security | Partial | Localhost endpoint; requires ANTHROPIC_API_KEY and has not been exercised against provider. |
| Privacy | Partial | No keyboard/input value reads; endpoint requires confirmation and rejects `sensitive`; extension UI transmission confirmation and robust sensitive detection not implemented. |
| Evidence validation | Partial | Backend checks submitted selectors and cited text; selector existence in live DOM is not checked by extension. |
| Scoring and export | Partial | Deterministic score and 70/30 blend/fallback integrated in panel; backend scores validated for exactly six principles before display/blending. JSON export includes scoring once generated. |
| DOM highlighting | Partial | Findings are clickable and invoke selector lookup, scroll, and outline; not runtime-verified in Chrome. |
| Automated tests | Partial | 7 tests pass, including execution of compiled scoring functions and mocked six-principle payloads. Browser DOM/runtime tests not available. |
| Three public website audits / three reports | Pending | No browser automation or network permission available in this execution. Reports directory intentionally has no fabricated reports. |
| Consistency / hallucination metrics | Pending | Requires actual repeated Claude calls and captured outputs. |
| Manual keyboard and screen reader comparison | Pending | Physical browser and screen-reader use required. |
| Grandmother / 3 A.M. evaluation | Pending | Must be evidence-based on selected site audits. |
| README, reflection, demo script | Partial | See README; demo materials provided; reflection is limited to actual development evidence. |
| Git commits and push | Pending | No commits made; remote push not attempted. |

## Checks run

- `npm run typecheck`: passed after removing unused import and replacing the partial worker.
- `npm run build`: previously passed before latest worker changes; rerun required.
- `npm test`, `npm run lint`: scripts now defined; rerun required.
- `npm view axe-core` failed with DNS `ENOTFOUND registry.npmjs.org`; npm cache contains no axe-core. axe-core remains absent.
- Git inspection: no Git process and no `.git/index.lock`; `.git` directory inaccessible to normal Git writes in this managed workspace. No stale lock existed to remove.
- Network diagnostics: registry `https://registry.npmjs.org/`, no proxy configured, DNS lookup returned no address, TCP connectivity failed, cache has no axe-core. No credentials were printed or changed.
- Chrome exists at `C:\Program Files\Google\Chrome\Application\chrome.exe`; headless `--dump-dom https://example.com` returned no page content, consistent with blocked network. CUA browser runtime failed during kernel asset initialization.
- `npm run typecheck`, `npm run lint`, `npm test` (7 passed), `npm run build`: passed after latest changes.
- Scoring tests execute compiled TypeScript functions and verify weighted arithmetic, fallback, and invalid/missing/incomplete response rejection.

## Human / environment actions

- Provide `ANTHROPIC_API_KEY` in a local environment to run actual LLM checks.
- Load unpacked extension in Chrome to verify runtime and perform manual navigation/screen reader review.
- Record demo video physically; no video is claimed.
