import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { cn } from '@/lib/utils';
import { Document } from '@shared';
import { Files } from 'lucide-react';

interface Props {
   document: Document;
   isInCollection: boolean;
   isToggled: boolean;
   onToggle: (id: string, wasIn: boolean) => void;
}

export function DocumentCardMini({
   document,
   isToggled,
   onToggle,
   isInCollection,
}: Props) {
   const { id, title, coverImageUrl, pageCount, status } = document;

   const { detail } = useCloudinaryUrl();

   const checked = isInCollection !== isToggled;

   return (
      <button
         type="button"
         aria-pressed={checked}
         onClick={() => onToggle(id, isInCollection)}
         className={`relative h-54 overflow-hidden rounded-lg border transition  group text-start  ${
            checked
               ? 'bg-primary/20 dark:bg-primary/10'
               : 'dark:bg-stone-950/30'
         }`}
      >
         {checked ? (
            <span className="absolute inset-0 z-30 rounded-md ring-2 ring-inset ring-primary pointer-events-none transition" />
         ) : (
            <span className="absolute inset-0 z-30 rounded-md ring-2 ring-inset ring-transparent group-hover:ring-primary pointer-events-none transition" />
         )}

         <div className="relative aspect-10/12 bg-muted shadow-sm">
            {coverImageUrl ? (
               <>
                  <img
                     src={detail(coverImageUrl, 200)}
                     alt=""
                     className="h-full w-full object-cover"
                  />
                  <span
                     className={cn(
                        'pointer-events-none absolute inset-0 bg-primary/40 transition-opacity',
                        checked ? 'opacity-100 dark:opacity-100' : 'opacity-0',
                     )}
                  />
               </>
            ) : (
               <div
                  className={`absolute inset-0 flex flex-col justify-center ${checked ? 'bg-teal-50 dark:bg-teal-900/70' : 'bg-stone-50 dark:bg-stone-900 '}`}
               >
                  <div className="flex flex-col items-center gap-1">
                     <Files
                        size={40}
                        strokeWidth={1.2}
                        className={
                           checked
                              ? 'text-teal-800/50 dark:text-teal-200/30'
                              : 'text-stone-400 dark:text-stone-700'
                        }
                     />
                     <span
                        className={`font-semibold dark:font-medium text-sm uppercase ${
                           checked
                              ? 'text-teal-800/50 dark:text-teal-200/40'
                              : 'text-stone-500/70 dark:text-stone-600'
                        }`}
                     >
                        No pages
                     </span>
                  </div>
               </div>
            )}
         </div>
         <div className="p-2">
            <p
               className={`truncate text-sm font-medium ${
                  checked
                     ? 'dark:text-teal-300 text-teal-900'
                     : 'text-secondary-foreground'
               }`}
            >
               {title.length > 60 ? `${title.slice(0, 60)}...` : title}
            </p>
            <p
               className={`text-xs ${checked ? 'text-primary' : 'text-muted-foreground'}`}
            >
               {status === 'processing'
                  ? 'Processing…'
                  : `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}`}
            </p>
         </div>
      </button>
   );
}
