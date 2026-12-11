# Enrichment lives in its own document, merged at emit and docs time

The human-facing annotations of a schema module (property descriptions, examples, `$comment`, property titles, and the replacement to name for a deprecated property) live in an enrichment document beside it, a Markdown file per schema module in `src/enrichment/`, not in the schema module's code. `emit` and `docs` merge the document into the JSON Schema they derive from the schema module. The schema module stays the source of truth for what a config instance may contain; the enrichment document is the source of truth for what it means.

The meaning of a property comes from the backend owners and other domain experts, not from the evidence, and it is refined over time. A Markdown document can be sent to those experts, read and edited without knowing the fluent builder, and reviewed entry by entry: each entry carries a status, draft or reviewed, and only reviewed entries reach consumers unless `--include-drafts` is given.

What stays in the schema module: `deprecated` (it decides what `docs` leaves out), `default` (a fact about how the backend behaves, next to the validation it belongs to), and the structural titles of roots, variants and object schemas, which a test requires.

Shared subschemas with a `$id` (the authenticators in `auth/`, the paging handlers in `paging/`) get one enrichment document each, in `src/enrichment/shared/`, applied wherever that `$id` appears, so their text is written once.

## Considered Options

- **Annotations in the schema module, on the fluent builder.** One place to edit, no merge step. Rejected: experts cannot review code, there is no place for a draft/reviewed status, and the fluent builder attaches `.title()`/`.description()` set after `.prop()` to the last property, which is easy to get wrong.
- **YAML or JSON enrichment documents.** Easier to parse. Rejected: harder for non-developers to read and edit; a strict, small Markdown structure is parsed just as reliably.
- **One enrichment document for all kinds.** Rejected: it would grow with every kind, and an expert usually knows one kind well.
