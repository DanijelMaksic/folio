import { Link } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { useListParams } from '@/hooks/useListParams';
import ListControls from '@/components/users/ListControls';
import AppPagination from '@/components/shared/AppPagination';
import NoNotes from '@/components/shared/NoNotes';
import { MessageSquareText, SearchX } from 'lucide-react';
import NoSearchResults from '@/components/shared/NoSearchResults';
import UserNote from '@/components/users/UserNote';
import { TextListSkeleton } from '@/components/shared/Skeletons';
import { useState } from 'react';

const SORTS = ['newest', 'oldest'] as const;

type Sort = (typeof SORTS)[number];

const OPTIONS = [
   { value: 'newest', label: 'Newest' },
   { value: 'oldest', label: 'Oldest' },
];

function UserNotesTab({ userId, isMe }: { userId: string; isMe: boolean }) {
   const { page, search, sort, input, setInput, setPage, setSort } =
      useListParams<Sort>(SORTS, 'newest');

   const { data, isLoading } = trpc.notes.listByUser.useQuery(
      { userId, page, limit: 10, search: search || undefined, sort },
      { placeholderData: (prev) => prev },
   );

   const notes = data?.notes ?? [];

   const [animateIn] = useState(isLoading);

   return (
      <>
         <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold phone:hidden">
               {isMe ? 'My notes' : 'List of notes'}
            </h3>
            <ListControls
               placeholder="Search notes..."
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
         ) : !notes.length ? (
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
                  <NoNotes isMe={isMe} />
               )}
            </div>
         ) : (
            <div className="flex flex-col gap-3">
               {notes.map((n) => (
                  <UserNote note={n} key={n.id} />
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

export default UserNotesTab;
