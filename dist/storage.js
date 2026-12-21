export function identifier(s) {
    if (typeof s !== "string" || !/^[a-z0-9_-]{1,100}$/i.test(s))
        throw TypeError("Use an opaque alphanumeric ID with optional dashes or underscores");
    return s;
}
export function request(r) {
    return new Promise((resolve, reject) => {
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
    });
}
export function checkFile(file) {
    if (!(file instanceof File) ||
        file.name.length > 1024 ||
        file.type.length > 255 ||
        file.size > 32 * 1024 * 1024)
        throw RangeError("Expected a file up to 32 MiB");
}
export class LocalStore {
    name;
    constructor(scope) {
        this.name = "form-survival/v1/" + identifier(scope);
    }
    // Keep IndexedDB transactions short. All Web Crypto runs outside transactions.
    async transaction(mode, run, bucket = "records") {
        const open = indexedDB.open(this.name, 1);
        open.onupgradeneeded = () => {
            open.result.createObjectStore("keys");
            open.result.createObjectStore("records");
        };
        const db = await request(open);
        try {
            const tx = db.transaction(bucket, mode);
            const done = new Promise((resolve, reject) => {
                tx.oncomplete = () => resolve();
                tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
            });
            try {
                const result = await run(tx.objectStore(bucket));
                await done;
                return result;
            }
            catch (error) {
                try {
                    tx.abort();
                }
                catch {
                    /* Already settled. */
                }
                await done.catch(() => { });
                throw error;
            }
        }
        finally {
            db.close();
        }
    }
    async key() {
        const existing = await this.transaction("readonly", (s) => request(s.get("aes")), "keys");
        if (existing)
            return existing;
        const generated = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
        return this.transaction("readwrite", async (s) => {
            const current = await request(s.get("aes"));
            if (current)
                return current;
            await request(s.add(generated, "aes"));
            return generated;
        }, "keys");
    }
    async seal(id, bytes) {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: new TextEncoder().encode(id) }, await this.key(), bytes);
        return { iv, data };
    }
    async open(id, record) {
        return crypto.subtle.decrypt({
            name: "AES-GCM",
            iv: record.iv,
            additionalData: new TextEncoder().encode(id),
        }, await this.key(), record.data);
    }
}
export function encode(v) {
    return new TextEncoder().encode(JSON.stringify(v)).buffer;
}
export function decode(data) {
    return JSON.parse(new TextDecoder().decode(data));
}
