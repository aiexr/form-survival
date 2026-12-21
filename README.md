# Form Survival

**Close the tab. Reopen it. Get the text and attachments back.** Save an unfinished browser form in IndexedDB and detect stale saves from another tab. Works with plain JavaScript and React.

[Source](https://github.com/aiexr/form-survival) · [npm](https://www.npmjs.com/package/@aiexr/form-survival) · [Examples](https://github.com/aiexr/form-survival/tree/main/examples) · [Agent skill](https://github.com/aiexr/form-survival/blob/main/skills/form-survival/SKILL.md)

Modern browsers with IndexedDB and Web Crypto · TypeScript declarations · Zero runtime dependencies · MIT

## Try it locally

```sh
npm install @aiexr/form-survival
python3 -m http.server 8000 --bind 127.0.0.1 --directory node_modules/@aiexr/form-survival
```

Open [the local example](http://127.0.0.1:8000/examples/index.html). Type a note, attach a file and wait for **Saved locally**. Reload to see the original file name and size. Discard the draft and reload again to verify it’s gone. The demo sends nothing off your device. Python only serves the example.

## Restore before saving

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

## Handle two tabs

Restore before enabling autosave. Populate your fields from `saved?.fields` and show the restored `saved?.files` as attachments. Pass those File objects directly to FormData. Saving replaces the entire list. Serialize saves in the UI while using revision checks. If two tabs load revision A, the first save creates revision B. The second tab receives a `DraftConflict` and can offer to reload or keep editing.

- A null expected revision creates a new draft only. A string requires that revision. Omitting it allows unconditional writes.
- On `DraftConflict`, keep the current edits and ask which revision to use. A successful save resolves after the IndexedDB transaction commits.
- React 18 and 19 can use `import { useDraft } from "@aiexr/form-survival/react"` in a client component. It provides the same methods and leaves restore and save timing to you.
- Use plain JSON fields up to 1 MiB and up to 32 files totaling 64 MiB, with a 32 MiB cap per file. Debounce frequent changes and handle quota errors.

## Browser storage

Use HTTPS or localhost. IndexedDB holds AES-GCM encrypted content and a non-exportable key in the same origin. Same-origin scripts can still use that key. Use opaque IDs, clear local data when appropriate, and avoid storing credentials or sensitive personal data. Browser storage can be evicted. Keep the server receipt as your confirmation.

## Coding agents

[Read the skill](https://github.com/aiexr/form-survival/blob/main/skills/form-survival/SKILL.md) or install it with `npx skills add aiexr/form-survival --skill form-survival`.

## Development

Run `npm ci` and `npm test` on Node.js 22+. Use a static server on localhost to open the browser demo in examples.
