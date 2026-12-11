# Glossary

**Config instance**
One real JSON configuration value as produced by the backend engine, e.g. a single `EndpointConfig` or `StepConfig` blob. Grown organically; the evidence a schema must cover.
_Avoid_: entry, record, row

**Kind**
The category that decides which schema a config instance is checked against (for endpoint configs, the step type, e.g. `API / File request`).
_Avoid_: type (overloaded with JSON Schema `type`)

**Config field**
The column of an exported row that holds a config instance, e.g. `EndpointConfig` or `StepConfig`. One kind may carry config instances in several config fields, each with its own shape.
_Avoid_: column, config (alone)

**Property**
A key inside a config instance, e.g. `Procedure` in a stored procedure `StepConfig`. A property may be required or optional in its schema.
_Avoid_: field (that is the config field holding the whole config instance)

**Refinement loop**
How a schema module is grown from the evidence: start from an empty strict schema, add every property the error groups reveal as required, relax the ones some config instances lack to optional, and mark obvious outliers deprecated. Repeat until coverage.

**Schema module**
A hand-written definition of the formal schema for the config instances of one kind in one config field. It names the kind and config field it covers. The source of truth for what a config instance may contain; the emitted JSON Schema is derived from it and its enrichment document.

**Shared subschema**
A subschema with a `$id` exported from a file in a subfolder of the schema directory (e.g. the authenticators in `auth/`), used as a variant in several schema modules. It has its own enrichment document, and the schema documentation describes it once, on one page per file.

**Coverage**
The state where every config instance of a kind validates against its schema. The goal of the refinement loop.

**Enrichment**
Adding human-facing annotations (title, description, examples, `$comment`) to a schema that has coverage, without changing what it accepts. Follows the refinement loop.

**Enrichment document**
The Markdown file holding the annotations of one schema module, or of one shared subschema, as entries keyed by property path. Reviewed by domain experts and merged into the emitted JSON Schema and the schema documentation.
_Avoid_: description file, annotations (for the document itself)

**Draft** / **Reviewed**
The status of an entry in an enrichment document. A draft entry may be guessed or incomplete; a reviewed entry has been checked by someone who knows the kind. Only reviewed entries reach consumers by default.

**Skipped**
A config instance that no schema applies to (unknown kind, a filled config field with no schema module for its kind, or the config is absent for that kind). Neither valid nor invalid.

**Error group**
All schema validation errors from one schema that share the same path and message, across config instances. The unit the report counts and ranks.
_Avoid_: error (when the grouped form is meant), error type

**Error example**
One config instance that contributed to an error group, shown to reveal what the schema does not yet accept: either the value at the error path or the whole config instance.
_Avoid_: sample
