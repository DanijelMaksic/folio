import { Link, Navigate } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { useSession } from '@/lib/auth-client';
import { OverviewStats } from '@/components/dashboard/OverviewStats';
import { AttentionCards } from '@/components/dashboard/AttentionCards';
import { RejectedList } from '@/components/dashboard/RejectedList';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import RoleRequestCard from '@/components/role-management/RoleRequestCard';
import { SuggestionNotifications } from '@/components/dashboard/CategorySuggestions';
import { isEditor } from '@shared';

export default function Dashboard() {
   const { data: session, isPending } = useSession();
   const user = session?.user;

   const overview = trpc.dashboard.getOverview.useQuery(undefined, {
      enabled: !!session?.user,
   });

   const editor = isEditor(user?.globalRole);

   if (isPending) return null;

   if (!session?.user) return <Navigate to="/sign-in" replace />;

   const data = overview.data;

   return (
      <div className="space-y-8">
         <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
               <h1 className="text-3xl font-semibold">
                  Welcome back, {user?.name || 'there'}
               </h1>
               <p className="text-[1rem] text-muted-foreground">
                  Here's what's happening in your workspace.
               </p>
            </div>
         </header>

         {overview.isError && (
            <p role="alert" className="text-sm text-error">
               Couldn't load your dashboard. {overview.error.message}
            </p>
         )}

         {data && data.rejectedTranscriptions.length > 0 && (
            <section aria-labelledby="rejected-heading" className="space-y-3">
               <h2 id="rejected-heading" className="text-lg font-medium">
                  Needs your attention
               </h2>

               <RejectedList items={data.rejectedTranscriptions} />
            </section>
         )}

         <SuggestionNotifications />

         {data && (
            <AttentionCards
               reviewQueueCount={data.reviewQueueCount}
               pendingRoleRequestCount={data.pendingRoleRequestCount}
            />
         )}

         <section aria-labelledby="stats-heading" className="space-y-3">
            <h2 id="stats-heading" className="text-xl font-medium">
               Your activity
            </h2>
            <OverviewStats
               stats={data?.stats ?? null}
               isLoading={overview.isLoading}
            />
         </section>

         {!editor && <RoleRequestCard globalRole={user?.globalRole!} />}

         <section aria-labelledby="docs-heading" className="space-y-3">
            <div className="flex items-center justify-between">
               <h2 id="docs-heading" className="text-xl font-medium">
                  Your recent documents
               </h2>
               {data?.recentDocuments.length! > 0 && (
                  <Link
                     to={`/users/${user?.username}`}
                     className="text-sm text-muted-foreground hover:underline hover:text-primary underline-offset-4"
                  >
                     View all
                  </Link>
               )}
            </div>

            <RecentDocuments
               documents={data?.recentDocuments ?? []}
               isLoading={overview.isLoading}
            />
         </section>
      </div>
   );
}
