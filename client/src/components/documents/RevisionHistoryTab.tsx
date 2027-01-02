import TranscriptionText from '@/components/documents/TranscriptionText';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { isContributor } from '@shared';
import { ArrowUpDown, Check, ChevronDown, FileClock } from 'lucide-react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { VersionsSkeleton } from '@/components/shared/Skeletons';

type RevisionsSort = 'newest' | 'oldest';

const SORTS: RevisionsSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<RevisionsSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

function RevisionHistoryTab() {
   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();
   const { data: session, isPending: isSessionPending } = useSession();
   const user = session?.user;
   const [searchParams, setSearchParams] = useSearchParams();

   const canTranscribe = isContributor(user?.globalRole);

   const rawSort = searchParams.get('sort') as RevisionsSort | null;
   const sort: RevisionsSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const { data: page, isLoading: isPageLoading } =
      trpc.pages.getByPageNumber.useQuery({
         documentId: documentId!,
         pageNumber: Number(pageNumber),
      });

   const { data: transcription, isLoading: isTranscriptionLoading } =
      trpc.transcriptions.getByPage.useQuery(
         { pageId: page?.id! },
         {
            enabled: canTranscribe,
         },
      );

   const { data: revisions, isLoading: isRevisionsLoading } =
      trpc.transcriptions.getRevisions.useQuery(
         { transcriptionId: transcription?.id ?? '', sort },
         { placeholderData: (prev) => prev, enabled: !!transcription },
      );

   const handleSetSort = (newSort: RevisionsSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const isLoading =
      isSessionPending ||
      isPageLoading ||
      isTranscriptionLoading ||
      isRevisionsLoading;

   const [animateIn] = useState(isLoading);

   if (!isSessionPending && !session)
      return (
         <div className="space-y-3 shadow-lg bg-muted rounded-md px-4 py-3 mb-13">
            <h2 className="text-lg font-medium">Revision history</h2>

            <div className="text-stone-500 dark:text-stone-500 flex flex-col items-center gap-2 py-10 text-center text-[1rem] border dark:border-none rounded-md bg-background/50 phone:px-3">
               <FileClock
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div>
                  <Link
                     to="/sign-in"
                     className="hover:underline font-semibold text-primary underline-offset-4"
                  >
                     Sign in
                  </Link>{' '}
                  <span>to access your transcription history</span>
               </div>
            </div>
         </div>
      );

   return (
      <div className="space-y-3 shadow-lg bg-muted rounded-md px-4 py-3 mb-13">
         <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Revision history</h2>

            {revisions && (
               <div className="flex items-center gap-2.5">
                  <span className="pl-3">
                     <ArrowUpDown className="text-stone-500" size={20} />
                  </span>

                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <Button
                              variant="outline"
                              className="justify-between min-w-26"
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
            )}
         </div>

         {isLoading ? (
            <VersionsSkeleton />
         ) : !revisions?.length ? (
            <div
               className={`text-stone-500 dark:text-stone-500 flex flex-col items-center gap-2 py-10 text-center text-[1rem] border dark:border-none rounded-md bg-background/50 ${animateIn ? 'page-enter' : ''}`}
            >
               <FileClock
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center px-3">
                  <span>No revisions yet</span>
                  <span>
                     Your drafts and submissions for this page will appear here
                  </span>
               </div>
            </div>
         ) : (
            <ul className={`space-y-3 ${animateIn ? 'page-enter' : ''}`}>
               {revisions.map((rev) => (
                  <li
                     key={rev.id}
                     className="border dark:border-none rounded-md bg-background/50 p-4 space-y-2"
                     data-testid="version-item"
                  >
                     <p className="text-muted-foreground">
                        {new Date(rev.savedAt).toLocaleString()}
                     </p>

                     {rev.isBlank ? (
                        <span className="text-muted-foreground text-[1rem]">
                           Blank page
                        </span>
                     ) : (
                        <p
                           data-testid="transcription-revision"
                           className="font-serif text-sm whitespace-pre-wrap"
                        >
                           <TranscriptionText
                              data-testid="transcription-revision"
                              content={rev.content}
                              className="text-[1rem] font-serif leading-7"
                           />
                        </p>
                     )}
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}

export default RevisionHistoryTab;
