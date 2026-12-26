import { Link, useNavigate } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { useSession } from '@/lib/auth-client';
import { formatDate, timeAgo } from '@/lib/helpers';
import { Button } from '@/components/ui/button';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';

type Props = {
   reviewQueueCount: number | null;
   pendingRoleRequestCount: number | null;
};

const rowStyle = 'flex items-center justify-between gap-3 py-2.5 text-sm';

function PreviewCard({
   testId,
   title,
   count,
   to,
   children,
}: {
   testId: string;
   title: string;
   count: number;
   to: string;
   children: React.ReactNode;
}) {
   return (
      <section
         data-testid={testId}
         className="flex flex-col rounded-lg bg-background border dark:border-none dark:bg-muted p-4 space-y-3"
      >
         <div className="flex items-center justify-between gap-3">
            <h2 className="font-medium text-lg">
               {title} <span className="text-muted-foreground">({count})</span>
            </h2>

            <Link
               to={to}
               className="text-sm text-primary underline-offset-4 hover:underline"
            >
               View all
            </Link>
         </div>
         <ul className="flex flex-col gap-3">{children}</ul>
      </section>
   );
}

function ReviewPreview({ count }: { count: number }) {
   const { data: session } = useSession();
   const navigate = useNavigate();
   const { data = [] } = trpc.transcriptions.listQueue.useQuery({
      sort: 'oldest',
      limit: 3,
   });

   return (
      <PreviewCard
         testId="attention-review"
         title="Transcriptions awaiting review"
         count={count}
         to="/dashboard/review?sort=oldest"
      >
         {data.map((item) => {
            const isOwn = session?.user.id === item.userId;
            const content = (
               <>
                  <div className="min-w-0 flex flex-col">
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

                     <div className="flex items-center gap-1">
                        <div className="text-muted-foreground">
                           {isOwn ? (
                              <span>Your submission,</span>
                           ) : (
                              <Link
                                 to={`/users/${item.contributorUsername}`}
                                 className="hover:text-primary hover:underline underline-offset-4"
                              >
                                 {item.contributorName},
                              </Link>
                           )}
                        </div>

                        <Tooltip>
                           <TooltipTrigger
                              render={
                                 <div className="flex items-center gap-3">
                                    <span className="text-muted-foreground">
                                       {timeAgo(item.updatedAt)}
                                    </span>
                                 </div>
                              }
                           />
                           <TooltipContent>
                              <span>{formatDate(item.updatedAt)}</span>
                           </TooltipContent>
                        </Tooltip>
                     </div>
                  </div>

                  {isOwn ? (
                     <Tooltip>
                        <TooltipTrigger
                           render={
                              <span className="inline-block w-fit">
                                 <Button
                                    disabled={session?.user.id === item.userId}
                                 >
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
               </>
            );

            return (
               <li
                  key={item.id}
                  className="dark:bg-input/50 bg-accent border border-stone-200 dark:border-none px-4 rounded-md"
               >
                  {isOwn ? (
                     <div className={rowStyle}>{content}</div>
                  ) : (
                     <div className={rowStyle}>{content}</div>
                  )}
               </li>
            );
         })}
      </PreviewCard>
   );
}

function RoleRequestPreview({ count }: { count: number }) {
   const { data: session } = useSession();
   const navigate = useNavigate();

   const { data = [] } = trpc.admin.listRoleRequests.useQuery({
      sort: 'newest',
      limit: 3,
   });

   return (
      <PreviewCard
         testId="attention-roles"
         title="Pending role requests"
         count={count}
         to="/dashboard/roles"
      >
         {data.map((request) => (
            <li
               key={request.id}
               className={`${rowStyle}dark:bg-input/50 bg-accent border border-stone-200 dark:border-none px-4 rounded-md`}
            >
               <div className="flex flex-col">
                  <div className="flex items-center gap-1">
                     <Link
                        to={`/users/${request.username}`}
                        className="truncate font-medium hover:text-primary hover:underline underline-offset-4"
                     >
                        {request.name}
                     </Link>
                     <span className="text-muted-foreground">
                        wants to be {request.requestedRole}
                     </span>
                  </div>

                  <Tooltip>
                     <TooltipTrigger
                        render={
                           <span className="text-muted-foreground text-sm w-fit">
                              {timeAgo(request.createdAt)}
                           </span>
                        }
                     />
                     <TooltipContent>
                        <span>{formatDate(request.createdAt)}</span>
                     </TooltipContent>
                  </Tooltip>
               </div>

               <Button
                  onClick={() => navigate(`/dashboard/roles`)}
                  disabled={session?.user.id === request.userId}
                  className="dark:font-semibold"
               >
                  Review
               </Button>
            </li>
         ))}
      </PreviewCard>
   );
}

export function AttentionCards({
   reviewQueueCount,
   pendingRoleRequestCount,
}: Props) {
   if (!reviewQueueCount && !pendingRoleRequestCount) return null;

   return (
      <div className="grid gap-6 lg:auto-cols-fr lg:grid-flow-col">
         {!!reviewQueueCount && <ReviewPreview count={reviewQueueCount} />}
         {!!pendingRoleRequestCount && (
            <RoleRequestPreview count={pendingRoleRequestCount} />
         )}
      </div>
   );
}
