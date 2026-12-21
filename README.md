# Form Survival

Recover unfinished forms with their original files. A revision check protects a draft from a stale tab, and reusing a File object skips repeat encryption of its bytes.

Modern browsers with IndexedDB and Web Crypto · TypeScript declarations · Zero runtime dependencies · MIT

```sh
npm install @aiexr/form-survival
```

```js
import { createDraft } from "@aiexr/form-survival";

const draft = createDraft("account42", "report17");
const saved = await draft.restore();
let revision = saved?.revision ?? null;

async function save(fields, files) {
  revision = await draft.save(fields, files, revision);
}

// After the server confirms submission
async function discard() {
  await draft.clear(revision);
}
```

## Recover a form

Restore before enabling autosave. Populate your fields from `saved?.fields` and show the restored `saved?.files` as attachments. Pass those File objects directly to FormData. Saving replaces the entire list. Serialize saves in the UI while using revision checks.

- A null expected revision creates a new draft only. A string requires that revision. Omitting it allows unconditional writes.
- On `DraftConflict`, keep the current edits and ask which revision to use. A successful save resolves after the IndexedDB transaction commits.
- React 18 and 19 can use `import { useDraft } from "@aiexr/form-survival/react"` in a client component. It provides the same methods and leaves restore and save timing to you.
- Use plain JSON fields up to 1 MiB and up to 32 files totaling 64 MiB, with a 32 MiB cap per file. Debounce frequent changes and handle quota errors.

Open [the demo](examples/index.html) through a localhost static server from the project root. Save a note with a file, refresh and discard it.

## Browser storage

Use HTTPS or localhost. IndexedDB holds AES-GCM encrypted content and a non-exportable key in the same origin. Same-origin scripts can still use that key. Use opaque IDs, clear local data when appropriate, and avoid storing credentials or sensitive personal data. Browser storage can be evicted. Keep the server receipt as your confirmation.

## Coding agents

[Read the skill](skills/form-survival/SKILL.md) or install it with `npx skills add aiexr/form-survival --skill form-survival`.

## Development

Run `npm ci` and `npm test` on Node.js 22+. Use a static server on localhost to open the browser demo in examples.
