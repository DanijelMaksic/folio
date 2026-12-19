import { useEffect, useRef } from 'react';

type Handlers = Partial<Record<string, () => void>>;

function isTyping(target: EventTarget | null) {
   if (!(target instanceof HTMLElement)) return false;
   if (target instanceof HTMLInputElement && target.type === 'range') {
      return false;
   }
   return (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
   );
}

export function useViewerShortcuts(handlers: Handlers, onUse?: () => void) {
   const ref = useRef({ handlers, onUse });
   ref.current = { handlers, onUse };

   useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
         if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;

         const key = e.key === '=' ? '+' : e.key.toLowerCase();
         const handler = ref.current.handlers[key];
         if (!handler) return;

         e.preventDefault();
         handler();
         ref.current.onUse?.();
      };

      document.addEventListener('keydown', onKeyDown);
      return () => document.removeEventListener('keydown', onKeyDown);
   }, []);
}
