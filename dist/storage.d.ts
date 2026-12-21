export type Sealed = {
    iv: Uint8Array<ArrayBuffer>;
    data: ArrayBuffer;
};
export declare function identifier(s: string): string;
export declare function request<T>(r: IDBRequest<T>): Promise<T>;
export declare function checkFile(file: File): void;
export declare class LocalStore {
    private readonly name;
    constructor(scope: string);
    transaction<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => Promise<T>, bucket?: string): Promise<T>;
    private key;
    seal(id: string, bytes: ArrayBuffer): Promise<Sealed>;
    open(id: string, record: Sealed): Promise<ArrayBuffer>;
}
export declare function encode(v: unknown): ArrayBuffer;
export declare function decode(data: ArrayBuffer): any;
