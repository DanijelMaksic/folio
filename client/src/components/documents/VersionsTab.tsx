import { trpc } from '@/lib/trpc';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Check, ChevronDown, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import TranscriptionText from '@/components/documents/TranscriptionText';
import { formatDate } from '@/lib/helpers';
import { VersionsSkeleton } from '@/components/shared/Skeletons';
import { useState } from 'react';

type VersionSort = 'newest' | 'oldest';

const SORTS: VersionSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<VersionSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

function VersionsTab() {
   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();
   const [searchParams, setSearchParams] = useSearchParams();

   const rawSort = searchParams.get('sort') as VersionSort | null;
   const sort: VersionSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const handleSetSort = (newSort: VersionSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const { data: page } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const { data: approved } = trpc.transcriptions.getApprovedByPage.useQuery(
      { pageId: page?.id! },
      { enabled: !!page?.id, placeholderData: (prev) => prev },
   );

   const { data: versions, isPending } = trpc.versions.listByPage.useQuery(
      { pageId: page?.id!, limit: 30, sort },
      { enabled: !!page?.id, placeholderData: (prev) => prev },
   );

   const [animateIn] = useState(isPending);

   return (
      <div className="space-y-3 shadow-lg bg-muted rounded-md px-4 py-3 mb-13">
         <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Version history</h2>

            {!!versions?.length && (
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

         {isPending ? (
            <VersionsSkeleton />
         ) : !versions?.length ? (
            <div
               className={`text-stone-500 dark:text-stone-500 flex flex-col items-center gap-3 py-10 text-center text-[1rem] border dark:border-none rounded-md bg-background/50 ${animateIn ? 'page-enter' : ''}`}
            >
               <FileText
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No approved transcriptions yet</span>
                  <span>
                     Once an editor approves a transcription, it will appear
                     here
                  </span>
               </div>
            </div>
         ) : (
            <ul className={`space-y-3 ${animateIn ? 'page-enter' : ''}`}>
               {versions.map((v) => (
                  <li
                     key={v.id}
                     className="border dark:border-none rounded-md bg-background/50 p-4 space-y-2"
                     data-testid="version-item"
                  >
                     <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                        {v.transcriptionId === approved?.id && (
                           <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground dark:font-semibold">
                              Current
                           </span>
                        )}
                        <span>{formatDate(v.approvedAt)}</span>
                        <span>•</span>
                        <span>
                           Transcribed by{' '}
                           {v.authorUsername ? (
                              <Link
                                 to={`/users/${v.authorUsername}`}
                                 className="text-primary hover:underline underline-offset-4"
                              >
                                 {v.authorUsername}
                              </Link>
                           ) : (
                              'Deleted user'
                           )}
                        </span>
                        <span>•</span>
                        <span>
                           Approved by{' '}
                           {v.approverUsername ? (
                              <Link
                                 to={`/users/${v.approverUsername}`}
                                 className="text-primary hover:underline underline-offset-4"
                              >
                                 {v.approverUsername}
                              </Link>
                           ) : (
                              'Deleted user'
                           )}
                        </span>
                     </div>

                     {v.isBlank ? (
                        <p className="text-muted-foreground">
                           This page is blank
                        </p>
                     ) : (
                        <TranscriptionText
                           className="text-[1rem] font-serif leading-7"
                           content={v.content}
                        />
                     )}
                  </li>
               ))}
            </ul>
         )}
      </div>
   );
}

export default VersionsTab;
