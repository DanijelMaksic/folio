import { trpc } from '@/lib/trpc';
import { useListParams } from '@/hooks/useListParams';
import ListControls from '@/components/users/ListControls';
import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import NoDocuments from '@/components/shared/NoDocuments';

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

   const { data, isLoading } = trpc.documents.list.useQuery(
      { userId, page, limit: 12, search: search || undefined, sort },
      { placeholderData: (prev) => prev },
   );

   const documents = data?.documents ?? [];

   return (
      <>
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">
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
            <p>Loading...</p>
         ) : !documents.length ? (
            <div className="mt-10">
               {search ? 'No results found for your search' : <NoDocuments />}
            </div>
         ) : (
            <div className="grid grid-cols-4 gap-4">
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
      </>
   );
}

export default UserDocumentsTab;
