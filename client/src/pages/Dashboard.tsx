import { Link, Navigate } from 'react-router-dom';
import { FileX2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useSession } from '@/lib/auth-client';
import { OverviewStats } from '@/components/dashboard/OverviewStats';
import { AttentionCards } from '@/components/dashboard/AttentionCards';
import { RejectedList } from '@/components/dashboard/RejectedList';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import RoleRequestCard from '@/components/role-management/RoleRequestCard';
import { SuggestionNotifications } from '@/components/dashboard/CategorySuggestions';
import { isEditor } from '@shared';
import { ContinueTranscribing } from '@/components/dashboard/ContinueTranscribing';
import { OverviewSkeleton } from '@/components/dashboard/DashboardSkeletons';
import { useState } from 'react';

export default function Dashboard() {
   const { data: session } = useSession();
   const user = session?.user;

   const overview = trpc.dashboard.getOverview.useQuery(undefined, {
      enabled: !!user,
   });

   const [animateIn] = useState(overview.isLoading);

   if (!user) return <Navigate to="/sign-in" replace />;

   if (overview.isLoading) return <OverviewSkeleton />;

   const editor = isEditor(user.globalRole);
   const isAdmin = user.globalRole === 'admin';
   const data = overview.data;
   const hasRejected = !!data?.rejectedTranscriptions.length;

   const rejectedSection = data && (
      <section
         aria-labelledby="rejected-heading"
         className="flex flex-1 flex-col space-y-3 rounded-lg border bg-background p-4 dark:border-none dark:bg-muted"
      >
         <h2 id="rejected-heading" className="text-lg font-medium">
            Rejected transcriptions
         </h2>

         {hasRejected ? (
            <RejectedList items={data.rejectedTranscriptions} />
         ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-stone-500 p-10 text-center">
               <FileX2
                  size={90}
                  strokeWidth={1.2}
                  className="mb-1 text-stone-400 dark:text-stone-700"
               />
               <p className="font-medium">No rejected transcriptions</p>
               <p className="text-sm">Returned work will appear here</p>
            </div>
         )}
      </section>
   );

   return (
      <div className={`space-y-10 ${animateIn ? 'page-enter' : ''}`}>
         <header className="flex flex-col gap-1 mb-8">
            <h1 className="text-3xl font-semibold">
               Welcome back, {user.name || 'there'}
            </h1>
            <p className="text-[1rem] text-muted-foreground">
               Here's what's happening in your workspace.
            </p>
         </header>

         {overview.isError && (
            <p role="alert" className="text-sm text-error">
               Couldn't load your dashboard. {overview.error.message}
            </p>
         )}

         <section aria-labelledby="updates-heading" className="space-y-3">
            <h2 id="updates-heading" className="text-xl font-medium">
               On your desk
            </h2>

            {data && (
               <div className="grid gap-6 lg:grid-cols-2 tablet:grid-cols-1">
                  <AttentionCards
                     reviewQueueCount={data.reviewQueueCount}
                     pendingRoleRequestCount={data.pendingRoleRequestCount}
                     isEditor={editor}
                     isAdmin={isAdmin}
                  />

                  {(!editor || (isAdmin && hasRejected)) && rejectedSection}

                  <div
                     className={`flex flex-col gap-6 empty:hidden ${isAdmin && !hasRejected ? 'lg:col-span-2' : ''}`}
                  >
                     {!editor && <SuggestionNotifications />}
                     {editor && !isAdmin && rejectedSection}
                     {!editor && (
                        <RoleRequestCard globalRole={user.globalRole!} />
                     )}
                  </div>
               </div>
            )}
         </section>

         {data && <ContinueTranscribing drafts={data.drafts} />}

         <section aria-labelledby="stats-heading" className="space-y-3">
            <h2 id="stats-heading" className="text-xl font-medium">
               Your activity
            </h2>
            <OverviewStats
               stats={data?.stats ?? null}
               isLoading={overview.isLoading}
            />
         </section>

         {!!data?.recentDocuments.length && (
            <section aria-labelledby="docs-heading" className="space-y-3">
               <div className="flex items-center justify-between">
                  <h2 id="docs-heading" className="text-xl font-medium">
                     Your recent documents
                  </h2>

                  <Link
                     to={`/users/${user.username}`}
                     className="font-semibold text-primary border border-primary rounded-md px-2 py-1 w-fit hover:bg-primary hover:text-primary-foreground transition phone:hidden"
                  >
                     View all
                  </Link>
               </div>

               <RecentDocuments
                  documents={data?.recentDocuments ?? []}
                  isLoading={overview.isLoading}
               />

               <Link
                  to={`/users/${user.username}`}
                  className="font-semibold hidden phone:block justify-self-center mt-7 text-lg text-primary border border-primary rounded-md px-3 py-1.5 w-fit hover:bg-primary hover:text-primary-foreground transition"
               >
                  View all
               </Link>
            </section>
         )}
      </div>
   );
}
