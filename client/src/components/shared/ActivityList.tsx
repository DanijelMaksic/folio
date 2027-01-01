import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import type { inferRouterOutputs } from '@trpc/server';
import { Button } from '@/components/ui/button';
import { AppRouter } from '@server/trpc/router';
import { formatDate, timeAgo } from '@/lib/helpers';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';

type Activity = inferRouterOutputs<AppRouter>['documents']['listActivity'];

interface ActivityListProps {
   data?: Activity;
   page: number;
   onPageChange: (page: number) => void;
   showDocumentTitle?: boolean;
}

const linkStyle =
   'font-medium text-primary hover:text-primary hover:underline underline-offset-4';

function UserName({
   username,
   name,
}: {
   username: string | null;
   name: string | null;
}) {
   if (!username) return <span className="font-medium">Deleted user</span>;

   return (
      <Link to={`/users/${username}`} className={linkStyle}>
         {name ?? username}
      </Link>
   );
}

function ActivityList({
   data,
   page,
   onPageChange,
   showDocumentTitle = false,
}: ActivityListProps) {
   if (!data) {
      return null;
   }

   if (data.totalCount === 0) {
      return (
         <div className="flex flex-col items-center gap-1 py-6 text-center">
            <History
               size={90}
               strokeWidth={1.2}
               className="text-stone-400 dark:text-stone-600"
            />
            <p className="font-medium text-stone-500">No activity yet</p>
            <p className="text-sm text-stone-500">
               Activity log will appear once a transcription is approved
            </p>
         </div>
      );
   }

   return (
      <div className="space-y-3">
         <ul className="mt-3">
            {data.items.map((item) => (
               <li
                  key={item.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 py-3 text-sm border-t last:border-b phone:gap-y-1"
               >
                  <p className="wrap-break-word leading-6 phone:col-span-2">
                     <UserName
                        username={item.authorUsername}
                        name={item.authorName}
                     />{' '}
                     transcribed{' '}
                     <Link
                        to={`/documents/${item.documentId}/pages/${item.pageNumber}`}
                        className={linkStyle}
                     >
                        {item.pageTitle}
                     </Link>
                     {showDocumentTitle && (
                        <>
                           {' '}
                           in{' '}
                           <Link
                              to={`/documents/${item.documentId}`}
                              className={linkStyle}
                           >
                              {item.documentTitle}
                           </Link>
                        </>
                     )}
                  </p>

                  <p className="col-start-1 row-start-2 text-muted-foreground">
                     Approved by{' '}
                     <UserName
                        username={item.reviewerUsername}
                        name={item.reviewerName}
                     />
                  </p>

                  <Tooltip>
                     <TooltipTrigger
                        render={
                           <span className="col-start-2 row-start-1 text-muted-foreground phone:row-start-2">
                              {timeAgo(item.approvedAt)}
                           </span>
                        }
                     />
                     <TooltipContent>
                        <span>{formatDate(item.approvedAt)}</span>
                     </TooltipContent>
                  </Tooltip>
               </li>
            ))}
         </ul>

         {data.totalPages > 1 && (
            <div className="flex justify-end gap-2">
               <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
               >
                  Previous
               </Button>
               <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page >= data.totalPages}
                  onClick={() => onPageChange(page + 1)}
               >
                  Next
               </Button>
            </div>
         )}
      </div>
   );
}

export default ActivityList;
