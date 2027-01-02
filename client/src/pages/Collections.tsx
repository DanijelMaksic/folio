import { useSearchParams } from 'react-router-dom';
import AppPagination from '@/components/shared/AppPagination';
import { trpc } from '@/lib/trpc';
import { isContributor } from '@shared';
import { Button } from '@/components/ui/button';
import { useSession } from '@/lib/auth-client';
import { CollectionCard } from '@/components/collections/CollectionCard';
import { ArrowUpDown, Check, ChevronDown, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import SearchBar from '@/components/shared/SearchBar';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import ColTranscribedFilter from '@/components/collections/ColTranscribedFilter';
import CategorySidebar from '@/components/categories/CategorySidebar';
import CreateCollectionModal from '@/components/collections/CreateCollectionModal';
import NoResultsMessage from '@/components/shared/NoResultsMessage';
import { CollectionListSkeleton } from '@/components/shared/Skeletons';
import ControlsDrawer from '@/components/shared/ControlsDrawer';

export type CollectionSort =
   | 'newest'
   | 'oldest'
   | 'title-asc'
   | 'most-completed'
   | 'least-completed';

const SORTS: CollectionSort[] = [
   'newest',
   'oldest',
   'title-asc',
   'most-completed',
   'least-completed',
];

const SORT_LABELS: Record<CollectionSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
   'title-asc': 'Title A–Z',
   'most-completed': 'Most completed',
   'least-completed': 'Least completed',
};

const STATUS_OPTIONS: { value: CollectionStatusType; label: string }[] = [
   { value: 'all-collections', label: 'All collections' },
   { value: 'in-progress', label: 'In progress' },
   { value: 'not-started', label: 'Not started' },
   { value: 'completed', label: 'Completed' },
];

const SORT_OPTIONS = SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }));

export type CollectionStatusType =
   | 'all-collections'
   | 'in-progress'
   | 'not-started'
   | 'completed';

const VALID_STATUSES: CollectionStatusType[] = [
   'all-collections',
   'in-progress',
   'not-started',
   'completed',
];

export default function Collections() {
   const [searchParams, setSearchParams] = useSearchParams();
   const { data: session } = useSession();
   const user = session?.user;
   const canTranscribe = isContributor(user?.globalRole);
   const [isCreateOpen, setIsCreateOpen] = useState(false);

   const page = Math.max(Number(searchParams.get('page')) || 1, 1);
   const search = searchParams.get('search') ?? '';
   const [inputValue, setInputValue] = useState(search);

   const rawSort = searchParams.get('sort') as CollectionSort | null;
   const sort: CollectionSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const rawStatus = searchParams.get('status') as CollectionStatusType | null;
   const status: CollectionStatusType =
      rawStatus && VALID_STATUSES.includes(rawStatus)
         ? rawStatus
         : 'all-collections';

   const handlePageChange = (newPage: number) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('page', String(newPage));
         return next;
      });
   };

   const handleSetSort = (newSort: CollectionSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const handleSetStatus = (newStatus: CollectionStatusType) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newStatus === 'all-collections') {
            next.delete('status');
         } else {
            next.set('status', newStatus);
         }
         next.set('page', '1');
         return next;
      });
   };

   const category = searchParams.get('cat') ?? '';

   const handleSetCategory = (slug: string) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (slug) next.set('cat', slug);
         else next.delete('cat');
         next.set('page', '1');
         return next;
      });
   };

   // Debounce writes to URL
   useEffect(() => {
      if (inputValue === search) return;

      const t = setTimeout(() => {
         setSearchParams(
            (prev) => {
               const next = new URLSearchParams(prev);
               if (inputValue) {
                  next.set('search', inputValue);
               } else {
                  next.delete('search');
               }
               next.set('page', '1');
               return next;
            },
            { replace: true },
         );
      }, 300);
      return () => clearTimeout(t);
   }, [inputValue, search]);

   const { data, isLoading } = trpc.collections.list.useQuery(
      {
         page,
         limit: 10,
         search: search || undefined,
         sort,
         status,
         categorySlug: category || undefined,
      },
      {
         placeholderData: (prev) => prev,
         staleTime: 1000,
      },
   );

   const [animateIn] = useState(isLoading);

   const handleClearAll = () => {
      setInputValue('');
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            next.delete('cat');
            next.delete('status');
            next.delete('search');
            next.set('page', '1');
            return next;
         },
         { replace: true },
      );
   };

   const collections = data?.collections ?? [];
   const totalPages = data?.totalPages ?? 1;
   const isProgressSort =
      sort === 'most-completed' || sort === 'least-completed';

   return (
      <div className="py-6 px-20 tablet:px-4 mb-12.5">
         <div className="flex items-center justify-between gap-3 border-b phone:border-none pb-3 mb-4">
            <h1 className="text-2xl font-semibold phone:hidden">Collections</h1>

            <div className="flex items-center gap-3 phone-lg:w-full">
               <div className="contents phone-lg:block phone-lg:min-w-0 phone-lg:flex-1">
                  <SearchBar
                     placeholder="Search collections..."
                     value={inputValue}
                     onChange={setInputValue}
                  />
               </div>

               <ControlsDrawer
                  category={category}
                  status={status}
                  sort={sort}
                  statusOptions={STATUS_OPTIONS}
                  sortOptions={SORT_OPTIONS}
                  onSetCategory={handleSetCategory}
                  onSetStatus={handleSetStatus}
                  onSetSort={handleSetSort}
                  onClearAll={handleClearAll}
               />

               <div className="tablet-sm:hidden">
                  <ColTranscribedFilter
                     onSetStatus={handleSetStatus}
                     status={status}
                  />
               </div>

               <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2.5 tablet-sm:hidden">
                     <span className="pl-3">
                        <ArrowUpDown className="text-stone-500" size={20} />
                     </span>

                     <DropdownMenu modal={false}>
                        <DropdownMenuTrigger
                           render={
                              <Button
                                 variant="outline"
                                 className="justify-between min-w-40"
                              >
                                 {SORT_LABELS[sort]}
                                 <ChevronDown className="size-4 text-muted-foreground" />
                              </Button>
                           }
                        />
                        <DropdownMenuContent align="end">
                           {SORTS.map((s) => (
                              <DropdownMenuItem
                                 key={s}
                                 onClick={() => handleSetSort(s)}
                              >
                                 {SORT_LABELS[s]}
                                 {s === sort && (
                                    <Check className="ml-auto size-4" />
                                 )}
                              </DropdownMenuItem>
                           ))}
                        </DropdownMenuContent>
                     </DropdownMenu>
                  </div>

                  {canTranscribe && (
                     <Button
                        onClick={() => setIsCreateOpen(true)}
                        className="dark:font-semibold tablet:hidden"
                     >
                        <Plus /> Create collection
                     </Button>
                  )}

                  {canTranscribe && (
                     <Button
                        onClick={() => setIsCreateOpen(true)}
                        aria-label="Create collection"
                        className="hidden dark:font-semibold tablet:block"
                     >
                        <Plus />
                     </Button>
                  )}
               </div>
            </div>
         </div>

         <div className="grid grid-cols-[17rem_minmax(0,1fr)] tablet:grid-cols-1 gap-12">
            <CategorySidebar value={category} onChange={handleSetCategory} />

            <div>
               {isLoading ? (
                  <CollectionListSkeleton />
               ) : !collections.length ? (
                  <NoResultsMessage
                     search={search}
                     category={category}
                     status={status}
                     type="collections"
                     onModalOpen={setIsCreateOpen}
                     isSignedIn={!!user}
                     onClearAll={handleClearAll}
                     isProgressSort={isProgressSort}
                  />
               ) : (
                  <div className={`${animateIn ? 'page-enter' : ''}`}>
                     <div className="grid grid-cols-1 gap-4 transition-opacity duration-150">
                        {collections.map((collection) => (
                           <CollectionCard
                              collection={collection}
                              key={collection.id}
                           />
                        ))}
                     </div>

                     {!collections.length ? null : (
                        <AppPagination
                           currentPage={page}
                           totalPages={totalPages}
                           onPageChange={handlePageChange}
                        />
                     )}
                  </div>
               )}
            </div>
         </div>

         {isCreateOpen && (
            <CreateCollectionModal
               onClose={() => setIsCreateOpen(false)}
               isLoading={isLoading}
            />
         )}
      </div>
   );
}
