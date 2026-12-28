import type { DashboardOverview } from '@folio/shared';
import { Button } from '@/components/ui/button';
import { useNavigate, Link } from 'react-router-dom';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatDate, timeAgo } from '@/lib/helpers';

type Props = { items: DashboardOverview['rejectedTranscriptions'] };

export function RejectedList({ items }: Props) {
   const navigate = useNavigate();

   return (
      <ul className="flex flex-col gap-3">
         {items.map((item) => (
            <li
               key={item.id}
               className="px-4 py-3 rounded-md dark:bg-input/50 dark:border-none bg-accent border"
            >
               <div className="text-sm font-medium flex items-center    justify-between gap-3">
                  <div>
                     <div className="block truncate font-medium text-[1rem]">
                        <Link
                           to={`/documents/${item.documentId}`}
                           className="hover:text-primary hover:underline underline-offset-4"
                        >
                           {item.documentTitle}
                        </Link>
                        <span> - </span>
                        <Link
                           to={`/documents/${item.documentId}/pages/${item.pageNumber}`}
                           className="hover:text-primary hover:underline underline-offset-4"
                        >
                           {item.pageTitle}{' '}
                        </Link>
                     </div>

                     <div className="text-sm text-muted-foreground">
                        <span>Transcription rejected </span>
                        <Tooltip>
                           <TooltipTrigger
                              render={
                                 <span className="text-muted-foreground text-sm w-fit">
                                    {timeAgo(item.updatedAt)}
                                 </span>
                              }
                           />
                           <TooltipContent>
                              <span>{formatDate(item.updatedAt)}</span>
                           </TooltipContent>
                        </Tooltip>
                     </div>
                  </div>

                  <Button
                     onClick={() =>
                        navigate(
                           `/documents/${item.documentId}/pages/${item.pageNumber}?tab=transcribe`,
                        )
                     }
                     className="dark:font-semibold"
                  >
                     Revise
                  </Button>
               </div>
            </li>
         ))}
      </ul>
   );
}
