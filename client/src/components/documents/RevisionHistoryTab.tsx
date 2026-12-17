import TranscriptionText from '@/components/documents/TranscriptionText';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { isContributor } from '@shared';
import { FileClock } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

function RevisionHistoryTab() {
   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();
   const { data: session, isPending } = useSession();
   const user = session?.user;

   const canTranscribe = isContributor(user?.globalRole);

   const { data: page } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const { data: transcription } = trpc.transcriptions.getByPage.useQuery(
      { pageId: page?.id! },
      {
         enabled: canTranscribe,
      },
   );

   const { data: revisions } = trpc.transcriptions.getRevisions.useQuery(
      { transcriptionId: transcription?.id ?? '' },
      { enabled: !!transcription },
   );

   if (isPending) return null;

   if (!session)
      return (
         <li className="text-stone-500 dark:text-stone-500 flex flex-col items-center gap-3 bg-muted py-10 text-center text-[1rem] border dark:border-none rounded-md">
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
               <span>to see your transcription history</span>
            </div>
         </li>
      );

   return (
      <ul className="mt-2 mb-12.5 space-y-2 max-h-96 overflow-y-auto">
         {!revisions?.length && (
            <li className="text-stone-500 dark:text-stone-500 flex flex-col items-center gap-3 bg-muted py-10 text-center text-[1rem] border dark:border-none rounded-md">
               <FileClock
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No revisions yet</span>
                  <span>
                     Your drafts and submissions for this page will appear here
                  </span>
               </div>
            </li>
         )}
         {revisions?.map((rev) => (
            <li
               key={rev.id}
               className="text-xs border rounded px-4 py-3 space-y-1 bg-muted dark:border-none"
            >
               <p className="text-muted-foreground">
                  {new Date(rev.savedAt).toLocaleString()}
               </p>

               {rev.isBlank ? (
                  <span className="text-muted-foreground text-sm">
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
   );
}

export default RevisionHistoryTab;
