import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { FeaturedCollectionSkeleton } from '@/components/shared/Skeletons';

function FeaturedCollections() {
   const [index, setIndex] = useState(0);

   const { data: collections = [], isLoading } =
      trpc.collections.listFeatured.useQuery();

   const totalSlides = collections.length;
   const collection = collections[index] ?? collections[0];

   const { detail } = useCloudinaryUrl();

   if (isLoading) {
      return (
         <section className="mx-auto w-full max-w-5xl tablet:px-4">
            <h2 className="font-serif text-3xl font-semibold">
               Featured collections
            </h2>
            <FeaturedCollectionSkeleton />
         </section>
      );
   }

   if (!collection) return null;

   const {
      coverImageUrl,
      creatorName,
      categoryName,
      title,
      description,
      id,
      documentCount,
   } = collection;

   const go = (step: number) =>
      setIndex((i) => (i + step + totalSlides) % totalSlides);

   return (
      <section
         aria-labelledby="featured"
         className="mx-auto w-full max-w-5xl tablet:px-4"
      >
         <h2 id="featured" className="font-serif text-3xl font-semibold">
            Featured collections
         </h2>

         <div className="mt-8 h-106 tablet-sm:h-90 phone:h-full grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] phone-lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] phone:grid-cols-1 overflow-hidden rounded-lg bg-card shadow-sm">
            {coverImageUrl ? (
               <img
                  src={detail(coverImageUrl, 450)}
                  alt=""
                  className="h-full w-full object-cover phone:hidden"
               />
            ) : (
               <div className="h-full w-full bg-stone-300 dark:bg-stone-800  flex flex-col items-center justify-center text-stone-400 dark:text-stone-700 gap-1 phone:hidden">
                  <Library size={100} />
                  <span className="font-bold text-lg uppercase text-stone-500/70 dark:text-stone-600">
                     No documents
                  </span>
               </div>
            )}

            <div className="min-h-0 flex flex-col justify-between px-8 tablet-sm:px-5 py-9 tablet-sm:py-5">
               <div>
                  <div className="space-x-2 text-sm text-muted-foreground mb-1">
                     <span>{creatorName ?? 'Deleted user'}</span>
                     <span>•</span>

                     <span>
                        {documentCount}{' '}
                        {Number(documentCount) === 1 ? 'Document' : 'Documents'}
                     </span>
                     {categoryName && (
                        <>
                           <span>•</span>
                           <span>{categoryName}</span>
                        </>
                     )}
                  </div>

                  <h3 className="font-serif text-2xl font-semibold mb-3 line-clamp-2">
                     {title}
                  </h3>
                  <p className="line-clamp-8 text-muted-foreground">
                     {description}
                  </p>
               </div>

               <Link
                  to={`/collections/${id}`}
                  className="font-semibold text-primary border border-primary rounded-md px-4 py-3 w-fit hover:bg-primary hover:text-primary-foreground transition phone:mt-6"
               >
                  View collection
               </Link>
            </div>
         </div>

         {totalSlides > 1 && (
            <div className="mt-4 flex items-center justify-end gap-3">
               <span
                  aria-live="polite"
                  className="text-[1rem] text-muted-foreground mr-3"
               >
                  {(index % totalSlides) + 1} / {totalSlides}
               </span>
               <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous collection"
                  onClick={() => go(-1)}
               >
                  <ChevronLeft className="size-5" />
               </Button>
               <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next collection"
                  onClick={() => go(1)}
               >
                  <ChevronRight className="size-5" />
               </Button>
            </div>
         )}
      </section>
   );
}

export default FeaturedCollections;
