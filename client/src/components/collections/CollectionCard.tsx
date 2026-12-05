import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { trpc } from '@/lib/trpc';
import { Collection } from '@shared';
import { Check, Library } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CollectionCard({
   collection,
   type,
}: {
   collection: Collection;
   type?: string;
}) {
   const { id, title, creatorName, coverImageUrl, categoryName, description } =
      collection;

   const { data: stats } = trpc.collections.getStats.useQuery({
      id: collection.id,
   });

   const { detail } = useCloudinaryUrl();

   const percentComplete = stats?.percent;
   const isComplete = percentComplete === 100;

   return (
      <Link
         to={`/collections/${id}`}
         data-testid="collection-card"
         className="max-h-90 relative isolate rounded-xl group transition duration-300 overflow-hidden bg-background dark:bg-muted shadow-md"
      >
         <span className="absolute inset-0 z-30 rounded-xl ring-3 ring-inset ring-transparent group-hover:ring-primary pointer-events-none transition" />

         <div className="flex justify-between">
            <div className="flex flex-col justify-between w-full">
               <div className="z-20 space-y-0.5 px-8 py-5">
                  <div className="space-x-2 text-sm text-muted-foreground">
                     {type === 'user' ? (
                        ''
                     ) : (
                        <>
                           <span>{creatorName ?? 'Deleted user'}</span>
                           <span>•</span>
                        </>
                     )}

                     <span>
                        {stats?.totalDocuments}{' '}
                        {Number(stats?.totalDocuments) === 1
                           ? 'Document'
                           : 'Documents'}
                     </span>
                     {categoryName && (
                        <>
                           <span>•</span>
                           <span>{categoryName}</span>
                        </>
                     )}
                  </div>

                  <h2 className="text-secondary-foreground text-3xl font-medium font-title leading-9.5 2xl:leading-9 lg:leading-9 md:leading-10 mt-2">
                     {title.length > (type === 'user' ? 60 : 100)
                        ? `${title.slice(0, type === 'user' ? 60 : 100)}...`
                        : title}
                  </h2>

                  {description && (
                     <p className="text-muted-foreground mt-4 mr-6 leading-[1.6rem]">
                        {description.length > (type === 'user' ? 500 : 590)
                           ? `${description.slice(0, type === 'user' ? 500 : 590)}...`
                           : description}
                     </p>
                  )}
               </div>

               {!isComplete ? (
                  <div
                     role="progressbar"
                     aria-valuenow={percentComplete}
                     aria-valuemin={0}
                     aria-valuemax={100}
                     className="relative h-11 w-full bg-stone-950/40 dark:bg-stone-950/50"
                  >
                     {percentComplete === 0 ? (
                        <p className="py-3 relative z-10 uppercase dark:text-stone-400 text-stone-50 font-semibold tracking-widest text-sm ml-8">
                           Not started
                        </p>
                     ) : (
                        <p className="py-3 relative z-10 uppercase text-teal-300 font-semibold tracking-widest text-sm ml-8">
                           {percentComplete}% Complete
                        </p>
                     )}
                     <div
                        className="absolute bottom-0 left-0 h-full bg-primary dark:bg-primary/40 transition-all"
                        style={{ width: `${percentComplete}%` }}
                     />
                  </div>
               ) : (
                  <div className="dark:bg-primary/40 bg-primary z-10 py-3 flex items-center justify-between gap-2">
                     <div className="flex items-center gap-2 uppercase text-teal-300 font-semibold tracking-widest text-sm ml-8">
                        <Check size={20} />
                        Completed
                     </div>
                  </div>
               )}
            </div>

            {coverImageUrl ? (
               <img
                  src={detail(coverImageUrl, 450)}
                  alt=""
                  className="h-90 min-w-70 object-cover"
               />
            ) : (
               <div className="h-90 min-w-70 bg-stone-300 dark:bg-stone-800 flex flex-col items-center justify-center text-stone-400 dark:text-stone-700 gap-1">
                  <Library size={100} />
                  <span className="font-bold text-lg uppercase text-stone-500/70 dark:text-stone-600">
                     No documents
                  </span>
               </div>
            )}
         </div>
      </Link>
   );
}
