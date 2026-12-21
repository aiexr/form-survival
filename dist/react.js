import { useMemo } from "react";
import { createDraft } from "./index.js";
/** Explicit restore and save keep the first render from overwriting an existing draft. */
export function useDraft(scope, id) {
    return useMemo(() => createDraft(scope, id), [scope, id]);
}
