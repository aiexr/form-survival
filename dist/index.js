import { LocalStore, checkFile, identifier, request, encode, decode, } from "./storage.js";
export class DraftConflict extends Error {
    constructor() {
        super("This draft changed in another session. Reload before saving.");
    }
}
/** Use one instance per draft. Operations on this instance are serialized. */
export function createDraft(scope, id) {
    const db = new LocalStore(scope);
    identifier(id);
    let tail = Promise.resolve();
    function serial(fn) {
        const result = tail.then(fn);
        tail = result.catch(() => { });
        return result;
    }
    const cache = new WeakMap();
    function fileBytes(file) {
        const existing = cache.get(file);
        if (existing)
            return existing;
        const saved = file
            .arrayBuffer()
            .then((bytes) => db.seal(id + "/file", bytes));
        cache.set(file, saved);
        saved.catch(() => cache.delete(file));
        return saved;
    }
    async function update(record, expected) {
        return db.transaction("readwrite", async (s) => {
            if (expected !== undefined) {
                const current = await request(s.get(id));
                if ((current?.revision ?? null) !== expected)
                    throw new DraftConflict();
            }
            if (record)
                await request(s.put(record, id));
            else
                await request(s.delete(id));
        });
    }
    return {
        async save(fields, files = [], expectedRevision) {
            if (!fields ||
                typeof fields !== "object" ||
                Array.isArray(fields) ||
                !Array.isArray(files) ||
                files.length > 32)
                throw TypeError("Expected fields and up to 32 files");
            const attachments = files.slice();
            attachments.forEach(checkFile);
            if (attachments.reduce((size, f) => size + f.size, 0) > 64 * 1024 * 1024)
                throw RangeError("Draft exceeds 64 MiB");
            const revision = crypto.randomUUID();
            const manifest = encode({
                fields,
                savedAt: Date.now(),
                files: attachments.map(({ name, type, lastModified }) => ({
                    name,
                    type,
                    lastModified,
                })),
            });
            if (manifest.byteLength > 1024 * 1024)
                throw RangeError("Fields exceed 1 MiB");
            return serial(async () => {
                const encrypted = await db.seal(id + "/" + revision, manifest);
                const bytes = await Promise.all(attachments.map(fileBytes));
                await update({ revision, manifest: encrypted, files: bytes }, expectedRevision);
                return revision;
            });
        },
        restore() {
            return serial(async () => {
                const r = await db.transaction("readonly", (s) => request(s.get(id)));
                if (!r)
                    return null;
                const { fields, savedAt, files } = decode(await db.open(id + "/" + r.revision, r.manifest));
                const restored = await Promise.all(r.files.map(async (data, i) => {
                    const meta = files[i];
                    const file = new File([await db.open(id + "/file", data)], meta.name, { type: meta.type, lastModified: meta.lastModified });
                    cache.set(file, Promise.resolve(data));
                    return file;
                }));
                return { fields, savedAt, files: restored, revision: r.revision };
            });
        },
        clear: (expectedRevision) => serial(() => update(null, expectedRevision)),
    };
}
