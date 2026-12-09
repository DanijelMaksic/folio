import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { Document } from '@shared';
import { Files } from 'lucide-react';

interface Props {
   document: Document;
   isSelected: boolean;
   onToggle: (id: string) => void;
}

export function DocumentCardMini({ document, isSelected, onToggle }: Props) {
   const { id, title, coverImageUrl, pageCount, status } = document;

   const { detail } = useCloudinaryUrl();

   return (
      <button
         type="button"
         aria-pressed={isSelected}
         onClick={() => onToggle(id)}
         className={`relative overflow-hidden rounded-lg border transition  group text-start  ${
            isSelected
               ? 'bg-primary/20 dark:bg-primary/10'
               : 'dark:bg-stone-950/30'
         }`}
      >
         {isSelected ? (
            <span className="absolute inset-0 z-30 rounded-md ring-2 ring-inset ring-primary pointer-events-none transition" />
         ) : (
            <span className="absolute inset-0 z-30 rounded-md ring-2 ring-inset ring-transparent group-hover:ring-primary pointer-events-none transition" />
         )}

         <div className="relative aspect-10/12 bg-muted shadow-sm">
            {coverImageUrl ? (
               <img
                  src={detail(coverImageUrl, 200)}
                  alt=""
                  className="h-full w-full object-cover"
               />
            ) : (
               <div
                  className={`absolute inset-0 flex flex-col justify-center ${isSelected ? 'bg-teal-50 dark:bg-teal-900/70' : 'bg-stone-50 dark:bg-stone-900 '}`}
               >
                  <div className="flex flex-col items-center gap-1">
                     <Files
                        size={40}
                        strokeWidth={1.2}
                        className={
                           isSelected
                              ? 'text-teal-800/50 dark:text-teal-200/30'
                              : 'text-stone-400 dark:text-stone-700'
                        }
                     />
                     <span
                        className={`font-semibold dark:font-medium text-sm uppercase ${
                           isSelected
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
                  isSelected
                     ? 'dark:text-teal-300 text-teal-900'
                     : 'text-secondary-foreground'
               }`}
            >
               {title.length > 60 ? `${title.slice(0, 60)}...` : title}
            </p>
            <p
               className={`text-xs ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}
            >
               {status === 'processing'
                  ? 'Processing…'
                  : `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}`}
            </p>
         </div>
      </button>
   );
}
