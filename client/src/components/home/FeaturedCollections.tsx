import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Layers, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';

function FeaturedCollections() {
   const { data: collections = [], isLoading } =
      trpc.collections.listFeatured.useQuery();
   const [index, setIndex] = useState(0);

   const totalDocuments = collections.length;
   const collection = collections[index] ?? collections[0];

   const { detail } = useCloudinaryUrl();

   if (!collection) return null;

   if (isLoading) return <p>Loading...</p>;

   const { coverImageUrl, creatorName, categoryName, title, description, id } =
      collection;

   const go = (step: number) =>
      setIndex((i) => (i + step + totalDocuments) % totalDocuments);

   return (
      <section aria-labelledby="featured" className="max-w-5xl">
         <h2 id="featured" className="font-serif text-3xl font-semibold">
            Featured collections
         </h2>

         <div className="mt-8 h-106 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] overflow-hidden rounded-lg bg-card shadow-sm">
            {coverImageUrl ? (
               <img
                  src={detail(coverImageUrl, 450)}
                  alt=""
                  className="h-full w-full object-cover"
               />
            ) : (
               <div className="h-full w-full bg-stone-300 dark:bg-stone-800  flex flex-col items-center justify-center text-stone-400 dark:text-stone-700 gap-1">
                  <Library size={100} />
                  <span className="font-bold text-lg uppercase text-stone-500/70 dark:text-stone-600">
                     No documents
                  </span>
               </div>
            )}

            <div className="min-h-0 flex flex-col justify-between px-8 py-9">
               <div>
                  <div className="space-x-2 text-sm text-muted-foreground mb-1">
                     <span>{creatorName ?? 'Deleted user'}</span>
                     <span>•</span>

                     <span>
                        {totalDocuments}{' '}
                        {Number(totalDocuments) === 1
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

                  <h3 className="font-serif text-2xl font-semibold mb-3 line-clamp-2">
                     {title}
                  </h3>
                  <p className="line-clamp-8 text-muted-foreground">
                     {description}
                  </p>
               </div>

               <Link
                  to={`/collections/${id}`}
                  className="font-semibold text-primary border border-primary rounded-md px-4 py-3 w-fit hover:bg-primary hover:text-primary-foreground transition"
               >
                  View collection
               </Link>
            </div>
         </div>

         {totalDocuments > 1 && (
            <div className="mt-4 flex items-center justify-end gap-3">
               <span
                  aria-live="polite"
                  className="text-[1rem] text-muted-foreground mr-3"
               >
                  {(index % totalDocuments) + 1} / {totalDocuments}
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
