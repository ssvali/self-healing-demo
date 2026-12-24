# Self-healing demo: good heal, false heal, governed heal

A tiny checkout page (`public/index.html`) with three versions, and one test scenario
run three ways. It supports the video "Your Self-Healing Tests Are Green. Is Your Product?"

## The three app versions

| Version | What changed | What a good test suite should do |
|---|---|---|
| `?v=1` | Baseline. Button is `#submit-btn`. | Pass |
| `?v=2` | Harmless refactor. Same "Place order" button, new id/class. | Pass (heal is fine, log it) |
| `?v=3` | **Bug.** The "Place order" button no longer renders. Only Cancel is left. | **Fail loudly** |

## The three test files

| File | Strategy |
|---|---|
| `01-baseline-no-healing.spec.ts` | Raw Playwright, brittle `#submit-btn` locator |
| `02-naive-healer.spec.ts` | Heals "whatever it takes": falls back to any button, relaxes failed assertions |
| `03-governed-healer.spec.ts` | Repairs locators only by role + accessible name, logs every heal, refuses to guess, never heals assertions |

## Expected results

| | v1 | v2 | v3 |
|---|---|---|---|
| 01 raw | pass | FAIL (locator broke) | FAIL (correct, by accident) |
| 02 naive | pass | pass (heal) | **PASS (false heal: clicks Cancel, then weakens the assertion)** |
| 03 governed | pass | pass (heal logged, review flagged) | **FAIL loudly (correct)** |

## Run it

```bash
npm install
npx playwright install chromium

npm run test:v1        # everything passes
npm run test:v2        # raw fails, both healers pass
npm run test:v3        # raw fails, NAIVE PASSES (the problem), governed fails (the fix)

npm run report         # HTML report; heals show up as annotations on each test
```

For recording, tests run with `slowMo` of 350 ms. Run headed so viewers can see the browser:

```bash
npx playwright test --project=app-v3 --headed
SLOWMO=0 npx playwright test --project=app-v3      # fast run (PowerShell: $env:SLOWMO=0)
```

To see a single test: `npx playwright test --project=app-v3 tests/02-naive-healer.spec.ts --headed`

You can also open the page by hand: `npm run serve`, then http://localhost:4173/?v=1 (or 2, 3).

## Using a real healer instead

The helpers in `helpers/healing.ts` are small stand-ins so the demo is deterministic.
To demo a real tool (for example Playwright's Healer agent), keep `01-baseline-no-healing.spec.ts`
as the target, point your tool at app-v2 and app-v3, and compare what it does with the
table above. Record whatever really happens; don't script it.

## What to say on camera

- v2 is what self-healing is for: cosmetic change, same behavior, correct repair.
- v3 is a real defect. The naive healer clicked Cancel and weakened the assertion, so the
  suite went green on a broken product.
- Governed healing repairs *locators*, never *intent*. No match on role + name means fail.
