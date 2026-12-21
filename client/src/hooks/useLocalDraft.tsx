import { useCallback, useEffect, useState } from 'react';

export type LocalDraft = {
   content: string;
   isBlank: boolean;
   savedAt: number;
};

export const DRAFT_PREFIX = 'folio:draft:';

function read(key: string | null): LocalDraft | null {
   if (!key) return null;
   try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as LocalDraft) : null;
   } catch {
      return null;
   }
}

export function useLocalDraft(key: string | null) {
   const [draft, setDraft] = useState<LocalDraft | null>(null);

   // the session may load after the first render, so read when the key appears
   useEffect(() => setDraft(read(key)), [key]);

   const save = useCallback(
      (value: Omit<LocalDraft, 'savedAt'>) => {
         if (!key) return;
         try {
            localStorage.setItem(
               key,
               JSON.stringify({ ...value, savedAt: Date.now() }),
            );
         } catch {}
      },
      [key],
   );

   const clear = useCallback(() => {
      if (!key) return;
      try {
         localStorage.removeItem(key);
      } catch {}
   }, [key]);

   return { draft, save, clear };
}
