import { Link } from 'react-router-dom';
import type { DashboardOverview } from '@shared';
import { formatDate, timeAgo } from '@/lib/helpers';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';

export function ContinueTranscribing({
   drafts,
}: {
   drafts: DashboardOverview['drafts'];
}) {
   const { detail } = useCloudinaryUrl();

   if (drafts.length === 0) return null;

   return (
      <section aria-labelledby="continue-heading" className="space-y-3">
         <h2 id="continue-heading" className="text-xl font-medium">
            Continue transcribing
         </h2>

         <ul className="grid gap-4 md:grid-cols-3">
            {drafts.map((draft) => (
               <li key={draft.id}>
                  <div className="flex h-full items-start gap-3 rounded-lg border bg-background dark:border-muted overflow-hidden dark:bg-muted">
                     <div className="h-30 w-24 shrink-0 bg-muted">
                        {draft.imageUrl && (
                           <img
                              src={detail(draft.imageUrl, 160)}
                              alt=""
                              className="size-full object-cover"
                           />
                        )}
                     </div>

                     <div className="min-w-0 px-2 py-3 flex flex-col justify-between h-full">
                        <div>
                           <Link
                              to={`/documents/${draft.documentId}`}
                              className="truncate text-lg font-medium hover:text-primary hover:underline underline-offset-4"
                           >
                              {draft.documentTitle}
                           </Link>

                           <p className="text-sm text-muted-foreground">
                              Page {draft.pageNumber} · saved{' '}
                              <Tooltip>
                                 <TooltipTrigger
                                    render={
                                       <span className="text-muted-foreground text-sm w-fit">
                                          {timeAgo(draft.updatedAt)}
                                       </span>
                                    }
                                 />
                                 <TooltipContent>
                                    <span>{formatDate(draft.updatedAt)}</span>
                                 </TooltipContent>
                              </Tooltip>
                           </p>
                        </div>

                        <Link
                           to={`/documents/${draft.documentId}/pages/${draft.pageNumber}?tab=transcribe`}
                           className="text-[1rem] text-primary hover:underline underline-offset-4 mb-2"
                        >
                           Continue
                        </Link>
                     </div>
                  </div>
               </li>
            ))}
         </ul>
      </section>
   );
}
