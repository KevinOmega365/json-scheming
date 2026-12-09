# Schema modules declare their own kind and config field

Each schema module names the one kind and one config field it covers (and whether that config field may be empty), and the CLI discovers schema modules from a directory instead of reading a list of mappings in `scheming.config.js`. Adding a kind is the most frequent change to this repo, and it should mean adding one file: with mappings in the config, every new schema module also needed a hand-edited mapping entry and an invented id, and the two could drift apart. The loader fails early when two schema modules share a root id or claim the same (kind, config field), so the safety the central list gave is kept.

## Considered Options

- **Mappings in `scheming.config.js` (the previous design).** Keeps schema modules ignorant of kinds, so one module could in principle serve several kinds. Rejected: no kind has needed that, and the price was a second place to edit for every new schema module.
- **An explicit list of schema module paths in the config.** Rejected for the same reason: still a second place to edit per kind.
