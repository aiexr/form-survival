/** Explicit restore and save keep the first render from overwriting an existing draft. */
export declare function useDraft<T extends object = Record<string, unknown>>(scope: string, id: string): {
    save(fields: T, files?: readonly File[], expectedRevision?: string | null): Promise<string>;
    restore(): Promise<import("./index.js").Draft<T> | null>;
    clear: (expectedRevision?: string | null) => Promise<void>;
};
