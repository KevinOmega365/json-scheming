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
