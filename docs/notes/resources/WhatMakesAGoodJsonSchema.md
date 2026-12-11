# What Makes a Good Json Schema

A good JSON Schema is clear, strict where it counts, easy to read, and reusable. It acts as both a reliable data validator and living documentation for your APIs, configs, or structured outputs.

## Structure & Clarity

* Explicit metadata: Include $schema to pin the draft version and $id to uniquely identify the schema.
* Clear naming: Use specific field names (like created_at or amount_usd) instead of vague ones.
* Helpful docs: Add title, description, and examples so humans and tools understand what each field means.
* Flat over deep: Keep nesting shallow and avoid extra fields you don't actually need.

## Strictness & Types

* Accurate types: Match data to exact types (string, integer, number, boolean, array, object) and explicitly allow null when missing values are valid.
* Tight constraints: Use enum for fixed choices, format (like email or date) for standard patterns, and bounds like minLength, minimum, or required to catch bad data early.
* Intentional extras: Decide deliberately whether additionalProperties should be allowed or blocked based on how strict your contract needs to be.

## Maintainability & Testing

* Reuse with $ref: Pull repeated objects or rules into shared definitions instead of copy-pasting.
* Start small: Begin with core rules and add complexity only as real needs show up.
* Treat it like code: Version changes intentionally and test schemas against both valid and invalid payloads in your build pipeline. 1, 2, 3 You can read more about the fundamentals in The basics on JSON Schema. 1 Are you writing a schema for API requests/responses, config files, or AI structured outputs? Sharing your use case lets me point out the exact keywords and trade-offs that matter most there.
