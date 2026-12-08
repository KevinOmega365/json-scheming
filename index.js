// Kept for `node index.js`: runs `scheming validate`. Prefer `npx scheming`.
process.argv.splice(2, 0, 'validate')
await import('./bin/scheming.js')
