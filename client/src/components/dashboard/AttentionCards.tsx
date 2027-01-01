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
import { ClipboardCheck, LucideIcon, UserRoundCheck } from 'lucide-react';

type Props = {
   reviewQueueCount: number | null;
   pendingRoleRequestCount: number | null;
   isEditor: boolean;
   isAdmin: boolean;
};

const rowStyle = 'flex items-center justify-between gap-3 py-2.5 text-sm';

function PreviewCard({
   testId,
   title,
   count,
   to,
   empty,
   children,
}: {
   testId: string;
   title: string;
   count: number | null;
   to: string;
   empty: { icon: LucideIcon; title: string; description: string };
   children: React.ReactNode;
}) {
   const EmptyIcon = empty.icon;

   return (
      <section
         data-testid={testId}
         className="flex flex-col rounded-lg bg-background border dark:border-none dark:bg-muted p-4 space-y-3"
      >
         <div className="flex items-center justify-between gap-3">
            <h2 className="font-medium text-lg">
               {title} <span className="text-muted-foreground">({count})</span>
            </h2>

            {!!count && (
               <Link
                  to={to}
                  className="text-sm text-primary underline-offset-4 hover:underline phone:hidden"
               >
                  View all
               </Link>
            )}
         </div>
         {!count ? (
            <div className="flex flex-col items-center p-6 text-center text-stone-500">
               <EmptyIcon
                  size={90}
                  strokeWidth={1.2}
                  className="mb-1 text-stone-400 dark:text-stone-700"
               />
               <p className="font-medium">{empty.title}</p>
               <p className="text-sm">{empty.description}</p>
            </div>
         ) : (
            <ul className="flex flex-col gap-3">{children}</ul>
         )}
         {!!count && (
            <Link
               to={to}
               className="text-sm text-primary underline-offset-4 hover:underline self-center hidden phone:block phone:self-end"
            >
               View all
            </Link>
         )}
      </section>
   );
}

function ReviewPreview({ count }: { count: number | null }) {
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
         empty={{
            icon: ClipboardCheck,
            title: 'No transcriptions pending review',
            description: 'New submissions will appear here',
         }}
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
                              <span className="inline-block w-fit phone:w-full">
                                 <Button disabled className="phone:w-full">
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
                        className="dark:font-semibold phone:w-full"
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
                  <div
                     className={`${rowStyle} phone:flex-col phone:items-stretch`}
                  >
                     {content}
                  </div>
               </li>
            );
         })}
      </PreviewCard>
   );
}

function RoleRequestPreview({ count }: { count: number | null }) {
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
         empty={{
            icon: UserRoundCheck,
            title: 'No pending requests',
            description: 'New role requests will show up here',
         }}
         to="/dashboard/roles"
      >
         {data.map((request) => (
            <li
               key={request.id}
               className={`${rowStyle} phone:flex phone:flex-col dark:bg-input/50 bg-accent border border-stone-200 dark:border-none px-4 rounded-md`}
            >
               <div className="flex flex-col phone:self-start">
                  <div className="flex items-center gap-1 phone:gap-0 flex-wrap">
                     <Tooltip>
                        <TooltipTrigger
                           render={
                              <span className="text-muted-foreground text-sm w-fit first-letter:uppercase phone:mr-1">
                                 {timeAgo(request.createdAt)}
                              </span>
                           }
                        />
                        <TooltipContent>
                           <span>{formatDate(request.createdAt)}</span>
                        </TooltipContent>
                     </Tooltip>

                     <Link
                        to={`/users/${request.username}`}
                        className="truncate font-medium hover:text-primary hover:underline underline-offset-4"
                     >
                        {request.name}
                     </Link>
                     <span className="text-muted-foreground">
                        requested to be {request.requestedRole}
                     </span>
                  </div>
               </div>

               <Button
                  onClick={() => navigate(`/dashboard/roles`)}
                  disabled={session?.user.id === request.userId}
                  className="dark:font-semibold phone:w-full"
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
   isEditor,
   isAdmin,
}: Props) {
   return (
      <>
         {isEditor && <ReviewPreview count={reviewQueueCount} />}
         {isAdmin && <RoleRequestPreview count={pendingRoleRequestCount} />}
      </>
   );
}
