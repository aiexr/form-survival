import { useMemo } from "react";
import { createDraft } from "./index.js";
/** Explicit restore and save keep the first render from overwriting an existing draft. */
export function useDraft<T extends object = Record<string, unknown>>(
  scope: string,
  id: string,
) {
  return useMemo(() => createDraft<T>(scope, id), [scope, id]);
}
