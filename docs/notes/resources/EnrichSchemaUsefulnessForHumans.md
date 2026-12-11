# Enrich Schema Usefulness for Humans

To make a technically valid JSON Schema genuinely useful for humans—whether they are reading auto-generated docs (like Swagger/Redoc), filling out auto-generated UI forms, or debugging—I would start by enriching it with annotation keywords.
These keywords don't change how data is validated, so your technical specification remains completely intact.

## 1. Essential Annotation Keywords

Here is how to transform a bare-bones technical schema into a self-documenting one:

| Keyword | Purpose for Humans | Best Practice |
| --- | --- | --- |
| title | A short, clean label (often used as a form field label or doc heading). | Keep it concise and human-readable (e.g., "Billing Address" instead of "billing_addr"). |
| description | Explains why the field exists, business logic, or edge cases. | Don't just repeat the type. Explain formatting nuances, side effects, or what happens if omitted. |
| examples | Provides concrete, realistic sample values (always an array). | Use realistic domain data rather than "string" or "test", and include edge cases if helpful. |
| default | Tells the user what value the system assumes if they leave the field blank. | Only add this if your backend or parser actually applies that fallback value. |
| deprecated | A boolean (true) warning users not to use a field in new integrations. | Always pair this with a description telling them which new field to use instead. |
| $comment | Notes intended strictly for the developers maintaining the schema, not end users. | Use this to explain regex logic or link to internal tickets without cluttering public docs. |

## 2. Before & After Example

Notice how the validation rules (type, pattern, minimum) stay identical, while the human context becomes clear:

Before (Technical Only):

``` json
{
  "type": "object",
  "properties": {
    "retry_backoff_ms": {
      "type": "integer",
      "minimum": 100
    },
    "legacy_token": {
      "type": "string"
    }
  }
}
```

After (Human-Enriched):

``` json
{
  "title": "Webhook Delivery Settings",
  "description": "Controls how the system retries failed event deliveries to your endpoint.",
  "type": "object",
  "properties": {
    "retry_backoff_ms": {
      "title": "Retry Backoff (Milliseconds)",
      "description": "The base wait time before the first retry attempt. Subsequent retries double this value exponentially.",
      "type": "integer",
      "minimum": 100,
      "default": 500,
      "examples":,
      "$comment": "Capped at 60000ms by the worker queue config, though not enforced at schema level."
    },
    "legacy_token": {
      "title": "Legacy Auth Token",
      "description": "Deprecated: Use 'bearer_token' instead. Support for this field will be removed in v3.",
      "type": "string",
      "deprecated": true,
      "examples": ["tok_live_98a7bc65"]
    }
  },
  "examples": [
    {
      "retry_backoff_ms": 1000
    }
  ]
}
```

## 3. Structuring Tips for Readability

* Add top-level examples: Putting an examples array at the root of an object gives developers a complete, copy-pasteable payload they can test immediately.
* Use Markdown in description: Most modern documentation renderers (like OpenAPI, Stoplight, and Redoc) render Markdown inside description fields, letting you use bullet points, bold text, or inline code for complex rules.
* Explain complex regexes: If you use a pattern keyword, always explain the expected format in plain English inside the description (e.g., "Must be 3 uppercase letters followed by 4 digits").
If you'd like, you can paste a snippet of your schema and let me know how humans interact with it (e.g., API documentation, dynamic UI forms, or configuration files), and I can enrich it with clear descriptions, titles, and realistic examples for you.
