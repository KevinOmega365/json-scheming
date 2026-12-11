# docs renders its own pages: one per schema module, one per file of shared subschemas

`scheming docs` writes the schema documentation with its own small renderer (`src/js/cli/docs.js`) over the enriched JSON Schema, instead of `@adobe/jsonschema2md`. It writes a `README.md` index, one `<id>.md` page per schema module and one `shared/<file>.md` page per file of shared subschemas (e.g. `shared/authenticator_types.md`).

A schema module page holds an example config instance, a property table (type, required, the first sentence of the description, one example), a table for every nested object and for every variant declared in the schema module, and a Notes section with the rest of the longer descriptions and the "To confirm:" questions of draft entries. A shared subschema is documented once, on its file's page, with an example and tables per variant, and linked from every page that uses it; that page links back to them.

jsonschema2md wrote a page per property and nested object: 204 pages for 16 schema modules, most of them a type and an example, with the description on the parent page. Readers had to click through tiny pages to see one config instance. Prototyped on branch `prototype/docs-layout`, which compared three layouts; this one was chosen.

## Considered Options

- **Keep jsonschema2md, with `singleFile: true` or merging its pages afterwards.** Rejected: its page structure is the problem, and bending it means fighting its output (and muting its console logging) rather than writing ours.
- **One page per module with a single flat table of all property paths** (prototype variant A). Compact, but deep paths like `AuthenticationHandlerConfig⟨OAuth 2 Client⟩.TokenRequestParameters.scope` are hard to read and the shared subschemas are repeated in every module.
- **One page per module with a section per property** (variant B). Reads well for a few properties, but a long page for the larger kinds, and also repeats the shared subschemas.
