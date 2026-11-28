# Arabic mobile UI localization — review sample

English → Arabic | 24 synthetic strings | independent demonstration

[Exercise brief](brief.md). Original synthetic source strings, no client materials or commissioned work. ChatGPT assisted with source examples, Arabic candidates, code, preview and documentation; a subsequent external AI review informed revisions. Owner's independent linguistic sign-off is pending.

## Deliverables

- [Review table](strings.csv) and [structured strings](strings.json)
- [Terminology decisions](glossary.md) and [machine-readable glossary](glossary.json)
- [Arabic preview](preview.html)
- [English Android resources](res/values/strings.xml) and [Arabic Android resources](res/values-ar/strings.xml)
- [QA script](qa.js) and [reproducible report](qa-report.json)

## Results and reproduction

24 rows: 5 OK, 17 revised (including style and terminology), 2 unresolved. 9 draft rows flagged by the expanded structural/lexical checks; 0 final rows flagged among the 22 non-question rows. 16/16 positive and negative controls passed in the generation environment. See the report for exact categories and limits. Run:

```sh
node samples/mobile-ui-ar-01/qa.js > /tmp/qa-report.json
diff -u samples/mobile-ui-ar-01/qa-report.json /tmp/qa-report.json
```

CI repeats this comparison and parses XML for well-formedness. No Android build has been performed.

## Integration notes

- S13 uses a unit label rather than a quantity-dependent noun; a production UI may instead use six Arabic plural categories.
- S21 and S22 have null targets and proposed options; excluded from both resource files and preview pending context.
- The preview isolates inserted mixed-direction values with HTML bdi. This does not establish Android rendering. The app should isolate runtime values (for example Android BidiFormatter.unicodeWrap with appropriate direction heuristics) before substitution; verify on devices.
- The checker compares token sets and reports positional reordering for review; it cannot infer semantic argument roles. Listed roles require human verification. Tag order is deliberately strict.
- Glossary rules map explicitly to string IDs. Character budgets remain null until layouts are supplied. Preview checks cover identifiers, not visual or semantic equivalence.
- The token grammar covers the documented examples, not all formatting dialects. XML well-formedness is not Android resource compilation or linguistic correctness.

No client delivery, measured translation accuracy, production readiness or human sign-off is claimed.
