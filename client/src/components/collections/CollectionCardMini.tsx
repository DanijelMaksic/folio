import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { cn } from '@/lib/utils';
import { Collection } from '@shared';
import { Library } from 'lucide-react';

export function CollectionCardMini({
   collection,
   onSelect,
   selectedId,
}: {
   collection: Collection;
   onSelect: (selectedId: string | null) => void;
   selectedId: string | null;
}) {
   const { title, coverImageUrl, categoryName, description } = collection;

   const { detail } = useCloudinaryUrl();

   return (
      <li
         data-testid="collection-card"
         onClick={() =>
            onSelect(selectedId === collection.id ? null : collection.id)
         }
         className={`max-h-90 relative isolate rounded-xl group transition duration-300 overflow-hidden mb-4 mr-1 last:mb-0 ${
            collection.id === selectedId
               ? 'bg-primary/30 dark:bg-primary/10'
               : 'bg-secondary dark:bg-background/50'
         }`}
      >
         {collection.id === selectedId ? (
            <span className="absolute inset-0 z-30 rounded-xl ring-3 ring-inset ring-primary pointer-events-none transition" />
         ) : (
            <span className="absolute inset-0 z-30 rounded-xl ring-3 ring-inset ring-transparent group-hover:ring-primary pointer-events-none transition" />
         )}

         <div className="grid grid-cols-[2.5fr_1fr] phone:grid-cols-1">
            <div className="flex flex-col justify-between w-full">
               <div className="z-20 space-y-0.5 px-8 py-5">
                  <div
                     className={`space-x-2 text-sm ${
                        collection.id === selectedId
                           ? 'text-primary'
                           : 'text-muted-foreground'
                     }`}
                  >
                     {categoryName && (
                        <>
                           <span>{categoryName}</span>
                        </>
                     )}
                  </div>

                  <h2
                     className={`text-2xl font-medium font-title leading-9.5 2xl:leading-9 lg:leading-9 md:leading-10 ${
                        collection.id === selectedId
                           ? 'dark:text-teal-300 text-teal-900'
                           : 'text-secondary-foreground'
                     }`}
                  >
                     {title.length > 60 ? `${title.slice(0, 60)}...` : title}
                  </h2>

                  {description && (
                     <p
                        className={`mr-6 leading-[1.6rem] ${
                           collection.id === selectedId
                              ? 'text-primary'
                              : 'text-muted-foreground'
                        }`}
                     >
                        {description.length > 190
                           ? `${description.slice(0, 190)}...`
                           : description}
                     </p>
                  )}
               </div>
            </div>

            {coverImageUrl ? (
               <div className="relative h-50 phone-lg:h-40 phone:hidden overflow-hidden">
                  <img
                     src={detail(coverImageUrl, 450)}
                     alt=""
                     className="h-full w-full object-cover"
                  />
                  <span
                     className={cn(
                        'pointer-events-none absolute inset-0 bg-primary/40 transition-opacity',
                        collection.id === selectedId
                           ? 'opacity-100 dark:opacity-70'
                           : 'opacity-0',
                     )}
                  />
               </div>
            ) : (
               <div
                  className={`h-50 phone-lg:h-40 phone:hidden flex flex-col items-center justify-center gap-1 ${
                     collection.id === selectedId
                        ? ' bg-teal-600/30 dark:bg-teal-900/80 text-teal-600/60 dark:text-teal-600/75'
                        : 'bg-stone-300 dark:bg-stone-800 text-stone-400 dark:text-stone-700'
                  }`}
               >
                  <Library size={70} />
                  <span
                     className={`font-bold text-sm uppercase ${
                        collection.id === selectedId
                           ? 'text-teal-600/70 dark:text-teal-600'
                           : 'text-stone-500/70 dark:text-stone-600'
                     }`}
                  >
                     No documents
                  </span>
               </div>
            )}
         </div>
      </li>
   );
}
