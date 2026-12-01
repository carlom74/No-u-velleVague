# Test report — No(u)velle vague 0.7.2 RC1

## Baseline and scope
- Baseline inspected: 0.7.1 RC1.
- New working copy: 0.7.2 RC1; baseline preserved.
- Runtime remains static/client-side; no backend or server component introduced.

## Automated checks
- JavaScript syntax checks (`public/js/model.js`, `public/js/novella-core.js`, `v07-app.js`): PASS.
- Static build check: PASS (8 essential files present).
- TypeScript check on `src/model.ts`: PASS.
- Node test suite: 39 PASS, 0 FAIL.

## Browser regression harness
`test/browser/nv072-parser-regression.html` exercises the exact L. 241/1990 and D.L. 69/2013 XML fixtures in a browser and checks:
1. L. 241/1990, art. 2-bis: inserted comma 1-bis recognized and novellable.
2. L. 241/1990, art. 2-bis: isolated `((29))` not treated as a normative comma.
3. L. 241/1990, art. 31: repealed and not novellable.
4. D.L. 69/2013, art. 12-bis: heading rubric separated from inserted normative text.

Status: NOT EXECUTED. A Chromium headless attempt did not complete within the available execution window. This is not a PASS.

## Not executed
- Full interactive browser E2E.
- Deployment and verification on GitHub Pages.
- User acceptance test on the two complete XML acts.

## Known remaining work
- Scenario-based highlighting in index and document text.
- Explicit dirty-state and Save / Don't save / Cancel navigation workflow (current project persistence is automatic and asynchronous).
- Aggregation formula cleanup and improved conflict explanations.
- TXT/HTML export metadata/footer.
- Full source/build pipeline harmonization between TypeScript source and static runtime modules.

## Status
RC partial for user testing; not a complete release.
