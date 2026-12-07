import { trpc } from '@/lib/trpc';
import { Link, useSearchParams } from 'react-router-dom';
import { isContributor } from '@shared';
import { Button } from '@/components/ui/button';
import { useSession } from '@/lib/auth-client';
import { DocumentCard } from '@/components/documents/DocumentCard.js';
import { ArrowUpDown, Check, ChevronDown, Library, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import SearchBar from '@/components/shared/SearchBar';
import AppPagination from '@/components/shared/AppPagination';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import DocTranscribedFilter from '@/components/documents/DocTranscribedFilter';
import CategorySidebar from '@/components/categories/CategorySidebar';
import UploadDocumentModal from '@/pages/UploadDocumentModal';

export type DocumentSort =
   | 'newest'
   | 'oldest'
   | 'title-asc'
   | 'most-completed'
   | 'least-completed';

const SORTS: DocumentSort[] = [
   'newest',
   'oldest',
   'title-asc',
   'most-completed',
   'least-completed',
];

const SORT_LABELS: Record<DocumentSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
   'title-asc': 'Title A–Z',
   'most-completed': 'Most completed',
   'least-completed': 'Least completed',
};

export type DocumentStatusType =
   | 'all-documents'
   | 'in-progress'
   | 'not-started'
   | 'completed';

const VALID_STATUSES: DocumentStatusType[] = [
   'all-documents',
   'in-progress',
   'not-started',
   'completed',
];

export default function Documents() {
   const [searchParams, setSearchParams] = useSearchParams();
   const { data: session } = useSession();
   const user = session?.user;
   const canTranscribe = isContributor(user?.globalRole);
   const [isUploadOpen, setIsUploadOpen] = useState(false);

   const page = Math.max(Number(searchParams.get('page')) || 1, 1);
   const search = searchParams.get('search') ?? '';
   const [inputValue, setInputValue] = useState(search);

   const rawSort = searchParams.get('sort') as DocumentSort | null;
   const sort: DocumentSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const rawStatus = searchParams.get('status') as DocumentStatusType | null;
   const status: DocumentStatusType =
      rawStatus && VALID_STATUSES.includes(rawStatus)
         ? rawStatus
         : 'all-documents';

   const category = searchParams.get('cat') ?? '';

   const { data, isLoading } = trpc.documents.list.useQuery(
      {
         page,
         limit: 20,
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

   const handlePageChange = (newPage: number) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('page', String(newPage));
         return next;
      });
   };

   const handleSetSort = (newSort: DocumentSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const handleSetStatus = (newStatus: DocumentStatusType) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newStatus === 'all-documents') {
            next.delete('status');
         } else {
            next.set('status', newStatus);
         }
         next.set('page', '1');
         return next;
      });
   };

   const handleSetCategory = (slug: string) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (slug) next.set('cat', slug);
         else next.delete('cat');
         next.set('page', '1');
         return next;
      });
   };

   useEffect(() => {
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
   }, [inputValue]);

   const documents = data?.documents ?? [];
   const totalPages = data?.totalPages ?? 1;

   return (
      <div className="py-6 px-20">
         <div className="flex items-center justify-between gap-3 border-b pb-3 mb-4">
            <h1
               data-testid="documents-label"
               className="text-2xl font-semibold"
            >
               Documents
            </h1>

            <div className="flex items-center gap-3">
               <SearchBar
                  placeholder="Search documents..."
                  value={inputValue}
                  onChange={setInputValue}
               />

               <DocTranscribedFilter
                  onSetStatus={handleSetStatus}
                  status={status}
               />

               <div className="flex items-center gap-2.5">
                  <span className="pl-3">
                     <ArrowUpDown className="text-stone-500" size={20} />
                  </span>

                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <Button
                              variant="outline"
                              className="justify-between min-w-41"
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
                     onClick={() => setIsUploadOpen(true)}
                     className="dark:font-semibold"
                  >
                     <Plus /> Upload document
                  </Button>
               )}
            </div>
         </div>

         <div className="grid grid-cols-1 gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
            {isLoading ? (
               <div>Loading</div>
            ) : (
               <CategorySidebar value={category} onChange={handleSetCategory} />
            )}

            <div>
               {isLoading ? (
                  <p>Loading...</p>
               ) : !documents.length ? (
                  <div className="text-[1rem] text-muted-foreground dark:text-stone-500 font-medium">
                     {search && status !== 'all-documents' ? (
                        'No documents match your search and filter'
                     ) : search ? (
                        `No results found for your search`
                     ) : status !== 'all-documents' ? (
                        'No documents match this filter'
                     ) : (
                        <div className="flex flex-col items-center mt-25">
                           <Library
                              size={120}
                              className="text-stone-400 dark:text-stone-700"
                           />
                           <span>No documents yet</span>
                           {user ? (
                              <span>
                                 <button
                                    className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                                    onClick={() => setIsUploadOpen(true)}
                                 >
                                    Upload a document
                                 </button>{' '}
                                 to start transcribing
                              </span>
                           ) : (
                              <span>
                                 <Link
                                    to="/sign-in"
                                    className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                                 >
                                    Sign in
                                 </Link>{' '}
                                 to upload documents
                              </span>
                           )}
                        </div>
                     )}
                  </div>
               ) : (
                  <div className="mb-12">
                     <div className="grid grid-cols-4 gap-3 transition-opacity duration-150">
                        {documents.map((document) => (
                           <DocumentCard
                              document={document}
                              key={document.id}
                           />
                        ))}
                     </div>

                     {!documents.length ? null : (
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

         {isUploadOpen && (
            <UploadDocumentModal
               onClose={() => setIsUploadOpen(false)}
               isLoading={isLoading}
            />
         )}
      </div>
   );
}
