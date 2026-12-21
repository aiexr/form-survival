export interface Draft<T> {
    fields: T;
    files: File[];
    revision: string;
    savedAt: number;
}
export declare class DraftConflict extends Error {
    constructor();
}
/** Use one instance per draft. Operations on this instance are serialized. */
export declare function createDraft<T extends object = Record<string, unknown>>(scope: string, id: string): {
    save(fields: T, files?: readonly File[], expectedRevision?: string | null): Promise<string>;
    restore(): Promise<Draft<T> | null>;
    clear: (expectedRevision?: string | null) => Promise<void>;
};
