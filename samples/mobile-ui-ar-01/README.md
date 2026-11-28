# Case study 01 — Arabic mobile UI localization QA

**Status: AI-assisted independent demonstration; structural checks executed; human linguistic review and device testing pending.**

## Market-derived brief

Inspired by a public Android localization proofreading [job brief](https://www.upwork.com/jobs/~022125544916957419480): review English-to-Arabic UI strings, preserve format tokens, use concise Modern Standard Arabic, and return row-level status and comments. This is not the client's content, a commission, a proposal, or an endorsement.

All 24 English strings and deliberately seeded draft defects are synthetic examples created for this exercise with ChatGPT assistance. DemoCall is a fictional sample brand label. The final Arabic candidates require the portfolio owner's own review before being represented as independently validated translation.

## Deliverables

- [Review table (CSV)](strings.csv) — spreadsheet-compatible, with source, draft, final candidate, comment and status.
- [Structured data (JSON)](strings.json)
- [Terminology decisions](glossary.md)
- [Structural QA script](qa.js) — no dependencies other than Node.js.
- [Executed structural QA report](qa-report.json)

## Results

| Metric | Value |
| --- | ---: |
| Reviewed synthetic rows | 24 |
| OK | 6 |
| Corrected | 16 |
| Question | 2 |
| Rows with seeded structural issues before correction | 8 |
| Rows with structural issues in final candidates | 0 |
| Negative controls detected | 4/4 |

The structural checks ran on the source data in a JavaScript execution environment. The standalone Node.js entry point includes a CSV consistency check; that file-level check has not yet been run in Node.js. Token checks cover %s, %d, positional variants, tag sequence, literal escaped line breaks, and fictional brand occurrence counts. This is not a general Android XML parser or translation accuracy metric.

## Reproduction

```bash
node samples/mobile-ui-ar-01/qa.js
```

## Acceptance limits

Rows marked Question are unresolved, not approved. Arabic terminology, intent, plural forms, bidirectional rendering, font behavior and actual screen fit require human and device review. No Android resources or real customer data were supplied. No claim of professional client delivery or production readiness is made.

The reusable public check is intentionally narrow and contains no private engineering implementation.
