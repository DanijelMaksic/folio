import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/lib/auth-client';
import { Link } from 'react-router-dom';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatDate, timeAgo } from '@/lib/helpers';

interface QueueItemProps {
   id: string;
   updatedAt: string;
   userId: string;
   status: 'draft' | 'submitted' | 'approved' | 'rejected';
   documentId: string;
   pageNumber: number;
   pageId: string;
   documentTitle: string;
   contributorUsername: string;
   contributorName: string;
}

function QueueItem({ item }: { item: QueueItemProps }) {
   const navigate = useNavigate();
   const { data: session } = useSession();

   const { data: page } = trpc.pages.getById.useQuery({
      pageId: item.pageId,
   });

   const isOwn = session?.user.id === item.userId;

   return (
      <Card key={item.id} className="dark:ring-0 bg-background dark:bg-muted">
         <CardHeader>
            <CardTitle className="text-lg">
               <Link
                  to={`/documents/${item.documentId}`}
                  className="hover:text-primary hover:underline underline-offset-4 transition"
               >
                  {item.documentTitle.length > 40
                     ? `${item.documentTitle.slice(0, 40)}...`
                     : item.documentTitle}{' '}
               </Link>
               -{' '}
               <Link
                  to={`/documents/${item.documentId}/pages/${item.pageNumber}`}
                  className="hover:text-primary hover:underline underline-offset-4 transition"
               >
                  {page?.title.length! > 40
                     ? `${page?.title.slice(0, 40)}...`
                     : page?.title}
               </Link>
            </CardTitle>
         </CardHeader>
         <CardContent className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5 text-sm text-muted-foreground">
               {isOwn ? (
                  <p>Your submission</p>
               ) : (
                  <p>
                     Contributor:{' '}
                     <Link
                        to={`/users/${item.contributorUsername}`}
                        className="font-medium text-primary hover:underline underline-offset-4"
                     >
                        {item.contributorName}
                     </Link>
                  </p>
               )}
               <p>
                  Submitted:{' '}
                  <Tooltip>
                     <TooltipTrigger
                        render={
                           <span className="font-medium text-foreground">
                              {timeAgo(item.updatedAt)}
                           </span>
                        }
                     />
                     <TooltipContent>
                        <span>{formatDate(item.updatedAt)}</span>
                     </TooltipContent>
                  </Tooltip>
               </p>
            </div>

            {isOwn ? (
               <Tooltip>
                  <TooltipTrigger
                     render={
                        <span className="inline-block w-fit">
                           <Button disabled={session?.user.id === item.userId}>
                              Review
                           </Button>
                        </span>
                     }
                  />
                  <TooltipContent>
                     <p>You cannot review your own transcription</p>
                  </TooltipContent>
               </Tooltip>
            ) : (
               <Button
                  onClick={() =>
                     navigate(
                        `/review/${item.documentId}/pages/${item.pageNumber}?userId=${item.userId}`,
                     )
                  }
                  disabled={session?.user.id === item.userId}
                  className="dark:font-semibold"
               >
                  Review
               </Button>
            )}
         </CardContent>
      </Card>
   );
}

export default QueueItem;
