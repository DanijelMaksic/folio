import { trpc } from '@/lib/trpc';
import { useListParams } from '@/hooks/useListParams';
import ListControls from '@/components/users/ListControls';
import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import NoDocuments from '@/components/shared/NoDocuments';
import NoSearchResults from '@/components/shared/NoSearchResults';
import { SearchX } from 'lucide-react';
import UploadDocumentModal from '@/pages/UploadDocumentModal';
import { useState } from 'react';
import { DocumentGridSkeleton } from '@/components/shared/Skeletons';

type DocumentSort =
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

type Sort = (typeof SORTS)[number];

const OPTIONS = [
   { value: 'newest', label: 'Newest' },
   { value: 'oldest', label: 'Oldest' },
   { value: 'title-asc', label: 'Title A–Z' },
   { value: 'most-completed', label: 'Most completed' },
   { value: 'least-completed', label: 'Least completed' },
];

function UserDocumentsTab({ userId, isMe }: { userId: string; isMe: boolean }) {
   const { page, search, sort, input, setInput, setPage, setSort } =
      useListParams<Sort>(SORTS, 'newest');

   const [isUploadOpen, setIsUploadOpen] = useState(false);

   const { data, isLoading } = trpc.documents.list.useQuery(
      { userId, page, limit: 12, search: search || undefined, sort },
      { placeholderData: (prev) => prev },
   );

   const documents = data?.documents ?? [];

   const [animateIn] = useState(isLoading);

   return (
      <>
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold phone:hidden">
               {isMe ? 'My documents' : 'List of documents'}
            </h3>

            <ListControls
               placeholder="Search documents..."
               input={input}
               onInput={setInput}
               sort={sort}
               onSort={(v) => setSort(v as Sort)}
               options={OPTIONS}
               sortWidth="41"
            />
         </div>

         {isLoading ? (
            <DocumentGridSkeleton
               className="grid-cols-4 gap-4"
               cardHeight="h-70"
            />
         ) : !documents.length ? (
            <div className={`mt-10 ${animateIn ? 'page-enter' : ''}`}>
               {search ? (
                  <NoSearchResults>
                     <SearchX
                        size={90}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700 mb-1"
                     />
                  </NoSearchResults>
               ) : (
                  <NoDocuments
                     isMe={isMe}
                     onOpenUploadModal={() => setIsUploadOpen(true)}
                  />
               )}
            </div>
         ) : (
            <div className="grid grid-cols-4 tablet-sm:grid-cols-3 phone-lg:grid-cols-2 phone:grid-cols-1 gap-4 phone:mx-6">
               {documents.map((d) => (
                  <DocumentCard key={d.id} document={d} type="user-page" />
               ))}
            </div>
         )}

         <AppPagination
            currentPage={page}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
         />

         {isUploadOpen && (
            <UploadDocumentModal
               onClose={() => setIsUploadOpen(false)}
               isLoading={isLoading}
            />
         )}
      </>
   );
}

export default UserDocumentsTab;
