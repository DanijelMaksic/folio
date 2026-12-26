import { Link } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { useSession } from '@/lib/auth-client';
import { timeAgo } from '@/lib/helpers';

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
         className="flex flex-col rounded-lg bg-background border dark:border-none dark:bg-muted p-4"
      >
         <h2 className="font-medium">
            {title} <span className="text-muted-foreground">({count})</span>
         </h2>
         <ul className="flex-1 divide-y">{children}</ul>
         <Link
            to={to}
            className="mt-2 self-end text-sm text-primary underline-offset-4 hover:underline"
         >
            View all
         </Link>
      </section>
   );
}

function ReviewPreview({ count }: { count: number }) {
   const { data: session } = useSession();
   const { data = [] } = trpc.transcriptions.listQueue.useQuery({
      sort: 'oldest',
      limit: 3,
   });

   return (
      <PreviewCard
         testId="attention-review"
         title="Awaiting review"
         count={count}
         to="/dashboard/review?sort=oldest"
      >
         {data.map((item) => {
            const isOwn = session?.user.id === item.userId;
            const content = (
               <>
                  <span className="min-w-0">
                     <span className="block truncate font-medium">
                        {item.documentTitle}, page {item.pageNumber}
                     </span>
                     <span className="text-muted-foreground">
                        {isOwn ? 'Your submission' : item.contributorUsername}
                     </span>
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                     {timeAgo(item.updatedAt)}
                  </span>
               </>
            );

            return (
               <li key={item.id}>
                  {isOwn ? (
                     <div className={rowStyle}>{content}</div>
                  ) : (
                     <Link
                        to={`/review/${item.documentId}/pages/${item.pageNumber}?userId=${item.userId}`}
                        className={`${rowStyle} hover:text-primary`}
                     >
                        {content}
                     </Link>
                  )}
               </li>
            );
         })}
      </PreviewCard>
   );
}

function RoleRequestPreview({ count }: { count: number }) {
   const { data = [] } = trpc.admin.listRoleRequests.useQuery({
      sort: 'newest',
      limit: 3,
   });

   return (
      <PreviewCard
         testId="attention-roles"
         title="Role requests"
         count={count}
         to="/dashboard/roles"
      >
         {data.map((request) => (
            <li key={request.id} className={rowStyle}>
               <span className="min-w-0">
                  <Link
                     to={`/users/${request.username}`}
                     className="block truncate font-medium hover:text-primary"
                  >
                     {request.name}
                  </Link>
                  <span className="capitalize text-muted-foreground">
                     Wants to be {request.requestedRole}
                  </span>
               </span>
               <span className="shrink-0 text-muted-foreground">
                  {timeAgo(request.createdAt)}
               </span>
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
