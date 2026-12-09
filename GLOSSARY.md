# Glossary

**Config instance**
One real JSON configuration value as produced by the backend engine, e.g. a single `EndpointConfig` or `StepConfig` blob. Grown organically; the evidence a schema must cover.
_Avoid_: entry, record, row

**Kind**
The category that decides which schema a config instance is checked against (for endpoint configs, the step type, e.g. `API / File request`).
_Avoid_: type (overloaded with JSON Schema `type`)

**Schema module**
A hand-written definition of the formal schema for one kind of config instance. The source of truth; the emitted JSON Schema is derived from it.

**Coverage**
The state where every config instance of a kind validates against its schema. The goal of the refinement loop.

**Skipped**
A config instance that no schema applies to (unknown kind, or the config is absent for that kind). Neither valid nor invalid.

**Error group**
All schema validation errors from one schema that share the same path and message, across config instances. The unit the report counts and ranks.
_Avoid_: error (when the grouped form is meant), error type

**Error example**
One config instance that contributed to an error group, shown to reveal what the schema does not yet accept: either the value at the error path or the whole config instance.
_Avoid_: sample
