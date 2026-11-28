# Arabic mobile UI localization — review sample

English → Arabic | Mobile calling interface | 24 strings

This independent demonstration follows the requirements of a [public Android localization brief](https://www.upwork.com/jobs/~022125544916957419480). It uses original synthetic source strings and seeded draft errors, not client materials. DemoCall is a fictional label for the example interface.

## Deliverables

| File | Purpose |
| --- | --- |
| [Review table](strings.csv) | Source, draft, revision, status and comments |
| [Structured strings](strings.json) | Machine-readable review data |
| [Terminology](glossary.md) | Consistent vocabulary and open questions |
| [Arabic interface preview](preview.html) | Responsive HTML mockup; mixed-direction values |
| [QA script](qa.js) | Structural checks and preview coverage |
| [Initial QA report](qa-report.json) | Recorded results on the synthetic data |

## Review results

| Status | Rows |
| --- | ---: |
| OK | 6 |
| Corrected (including stylistic edits) | 16 |
| Question | 2 |
| Total | 24 |

Eight draft rows contained seeded token, formatting, line-break or brand defects. The first structural check found no remaining defects in those categories; four negative controls were detected. The revised sample adds a browser mockup covering all 22 non-question rows and automated file consistency checks.

Run the checks with Node.js:

```sh
node samples/mobile-ui-ar-01/qa.js
```

Open preview.html in a browser to inspect the Arabic layout. The mockup is not an Android app; device layout, actual string limits and production integration remain untested.

## Review notes

Credit and Transfer remain provisional pending product context. Structural checks do not measure translation accuracy. The draft was prepared with AI assistance; independent linguistic sign-off by the portfolio owner is pending. No client engagement or human approval is claimed.
