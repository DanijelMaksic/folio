import { trpc } from '@/lib/trpc';
import { useListParams } from '@/hooks/useListParams';
import ListControls from '@/components/users/ListControls';
import AppPagination from '@/components/shared/AppPagination';
import { CollectionCard } from '@/components/collections/CollectionCard';
import NoCollections from '@/components/shared/NoCollections';
import { SearchX } from 'lucide-react';
import NoSearchResults from '@/components/shared/NoSearchResults';
import CreateCollectionModal from '@/components/collections/CreateCollectionModal';
import { useState } from 'react';
import { CollectionListSkeleton } from '@/components/shared/Skeletons';

const SORTS = [
   'newest',
   'oldest',
   'title-asc',
   'most-completed',
   'least-completed',
] as const;
type Sort = (typeof SORTS)[number];

const OPTIONS = [
   { value: 'newest', label: 'Newest' },
   { value: 'oldest', label: 'Oldest' },
   { value: 'title-asc', label: 'Title A–Z' },
   { value: 'most-completed', label: 'Most completed' },
   { value: 'least-completed', label: 'Least completed' },
];

function UserCollectionsTab({
   userId,
   isMe,
}: {
   userId: string;
   isMe: boolean;
}) {
   const { page, search, sort, input, setInput, setPage, setSort } =
      useListParams<Sort>(SORTS, 'newest');

   const [isCreateOpen, setIsCreateOpen] = useState(false);

   const { data, isLoading } = trpc.collections.list.useQuery(
      { userId, page, limit: 10, search: search || undefined, sort },
      { placeholderData: (prev) => prev },
   );

   const collections = data?.collections ?? [];

   const [animateIn] = useState(isLoading);

   return (
      <>
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold phone:hidden">
               {isMe ? 'My collections' : 'List of collections'}
            </h3>

            <ListControls
               placeholder="Search collections..."
               input={input}
               onInput={setInput}
               sort={sort}
               onSort={(v) => setSort(v as Sort)}
               options={OPTIONS}
               sortWidth="41"
            />
         </div>

         {isLoading ? (
            <CollectionListSkeleton />
         ) : !collections.length ? (
            <div
               className={`text-muted-foreground mt-10 ${animateIn ? 'page-enter' : ''}`}
            >
               {search ? (
                  <NoSearchResults>
                     <SearchX
                        size={90}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700 mb-1"
                     />
                  </NoSearchResults>
               ) : (
                  <NoCollections
                     isMe={isMe}
                     onOpenCreateCollection={() => setIsCreateOpen(true)}
                  />
               )}
            </div>
         ) : (
            <div className="grid grid-cols-1 gap-4">
               {collections.map((collection) => (
                  <CollectionCard
                     key={collection.id}
                     collection={collection}
                     type="user"
                  />
               ))}
            </div>
         )}

         <AppPagination
            currentPage={page}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
         />

         {isCreateOpen && (
            <CreateCollectionModal
               onClose={() => setIsCreateOpen(false)}
               isLoading={isLoading}
            />
         )}
      </>
   );
}

export default UserCollectionsTab;
