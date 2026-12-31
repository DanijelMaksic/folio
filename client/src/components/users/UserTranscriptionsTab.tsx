import { Link, useSearchParams } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import AppPagination from '@/components/shared/AppPagination';
import { useListParams } from '@/hooks/useListParams';
import TranscriptionText from '@/components/documents/TranscriptionText';
import { formatDate } from '@/lib/helpers';
import ListControls from '@/components/users/ListControls';
import NoTranscriptions from '@/components/shared/NoTranscriptions';
import NoSearchResults from '@/components/shared/NoSearchResults';
import { SearchX } from 'lucide-react';
import { TextListSkeleton } from '@/components/shared/Skeletons';
import { useState } from 'react';

const SORTS = ['newest', 'oldest'] as const;

type Sort = (typeof SORTS)[number];

const OPTIONS = [
   { value: 'newest', label: 'Newest' },
   { value: 'oldest', label: 'Oldest' },
];

function UserTranscriptionsTab({
   userId,
   isMe,
}: {
   userId: string;
   isMe: boolean;
}) {
   const { page, search, sort, input, setInput, setSort } = useListParams<Sort>(
      SORTS,
      'newest',
   );

   const [searchParams, setSearchParams] = useSearchParams();

   const handlePageChange = (newPage: number) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('page', String(newPage));
         return next;
      });
   };

   const { data, isLoading } = trpc.versions.listByUser.useQuery(
      { userId: userId, limit: 10, page, sort, search: search || undefined },
      { enabled: !!userId, placeholderData: (prev) => prev },
   );

   const [animateIn] = useState(isLoading);

   return (
      <>
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold phone:hidden">
               {isMe
                  ? 'My approved transcriptions'
                  : 'List of approved transcriptions'}
            </h3>

            <ListControls
               placeholder="Search transcriptions..."
               input={input}
               onInput={setInput}
               sort={sort}
               onSort={(v) => setSort(v as Sort)}
               options={OPTIONS}
               sortWidth="26"
            />
         </div>

         {isLoading ? (
            <TextListSkeleton />
         ) : !data?.versions.length ? (
            <div
               className={`text-muted-foreground mt-10 ${animateIn ? 'page-enter' : ''}`}
            >
               {search ? (
                  <NoSearchResults>
                     {' '}
                     <SearchX
                        size={90}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700 mb-1"
                     />
                  </NoSearchResults>
               ) : (
                  <NoTranscriptions isMe={isMe} />
               )}
            </div>
         ) : (
            <div className="flex flex-col gap-3">
               {data?.versions.map((t) => (
                  <div
                     key={t.id}
                     className="border rounded-md bg-muted py-3 px-6"
                  >
                     <div className="flex flex-wrap items-center justify-between gap-x-2 text-sm text-muted-foreground mb-1">
                        <div className="flex items-center gap-1.5">
                           <Link
                              to={`/documents/${t.documentId}`}
                              className="hover:underline text-primary underline-offset-4"
                           >
                              {t.documentTitle.length > 40
                                 ? `${t.documentTitle.slice(0, 40)}...`
                                 : t.documentTitle}
                           </Link>
                           <span>•</span>
                           <Link
                              className="hover:underline text-primary underline-offset-4"
                              to={`/documents/${t.documentId}/pages/${t.pageNumber}`}
                           >
                              {t.pageTitle.length > 20
                                 ? `${t.pageTitle.slice(0, 20)}...`
                                 : t.pageTitle}{' '}
                           </Link>
                           <span>•</span>{' '}
                           <span>{formatDate(t.approvedAt)}</span>{' '}
                           {t.isCurrent ? (
                              ''
                           ) : (
                              <>
                                 •{' '}
                                 <span className="text-sm border border-border capitalize bg-muted rounded-md text-muted-foreground px-2 py-0.5">
                                    Replaced
                                 </span>
                              </>
                           )}
                        </div>

                        <div>
                           <span>Approved by:</span>{' '}
                           <Link
                              to={`/users/${t.approverUsername}`}
                              className="hover:underline text-primary underline-offset-4"
                           >
                              {t.approverUsername}
                           </Link>
                        </div>
                     </div>

                     {t.isBlank && (
                        <p className="text-muted-foreground">
                           This page is blank
                        </p>
                     )}
                     <TranscriptionText
                        content={t.content}
                        className="line-clamp-12"
                     />
                  </div>
               ))}
            </div>
         )}

         <AppPagination
            currentPage={page}
            totalPages={data?.totalPages ?? 1}
            onPageChange={handlePageChange}
         />
      </>
   );
}

export default UserTranscriptionsTab;
