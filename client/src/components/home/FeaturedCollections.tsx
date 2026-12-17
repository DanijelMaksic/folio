import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Layers, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';

function FeaturedCollections() {
   const { data: collections = [] } = trpc.collections.listFeatured.useQuery();
   const [index, setIndex] = useState(0);

   const total = collections.length;
   const collection = collections[index] ?? collections[0];

   if (!collection) return <div>No featured collections</div>;

   const go = (step: number) => setIndex((i) => (i + step + total) % total);

   const { detail } = useCloudinaryUrl();

   return (
      <section aria-labelledby="featured" className="max-w-5xl">
         <h2 id="featured" className="font-serif text-2xl font-semibold">
            Featured collections
         </h2>

         <div className="mt-8 grid grid-cols-2 overflow-hidden rounded-lg border bg-card">
            {collection.coverImageUrl ? (
               <img
                  src={detail(collection.coverImageUrl, 450)}
                  alt=""
                  className="h-70 w-full object-cover"
               />
            ) : (
               <div className="h-70 min-w-70 bg-stone-300 dark:bg-stone-800 flex flex-col items-center justify-center text-stone-400 dark:text-stone-700 gap-1">
                  <Library size={100} />
                  <span className="font-bold text-lg uppercase text-stone-500/70 dark:text-stone-600">
                     No documents
                  </span>
               </div>
            )}

            <div className="flex min-w-0 flex-col justify-center gap-3 p-8">
               <h3 className="font-serif text-xl font-semibold">
                  {collection.title}
               </h3>
               <p className="line-clamp-3 text-muted-foreground">
                  {collection.description}
               </p>
               <Link
                  to={`/collections/${collection.id}`} // CONFIRM route
                  className="font-semibold text-primary underline-offset-4 hover:underline"
               >
                  View collection
               </Link>
            </div>
         </div>

         {total > 1 && (
            <div className="mt-4 flex items-center justify-end gap-2">
               <span
                  aria-live="polite"
                  className="text-sm text-muted-foreground"
               >
                  {(index % total) + 1} / {total}
               </span>
               <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous collection"
                  onClick={() => go(-1)}
               >
                  <ChevronLeft />
               </Button>
               <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next collection"
                  onClick={() => go(1)}
               >
                  <ChevronRight />
               </Button>
            </div>
         )}
      </section>
   );
}

export default FeaturedCollections;
