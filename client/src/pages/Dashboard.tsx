import { Link, Navigate } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { useSession } from '@/lib/auth-client';
import { OverviewStats } from '@/components/dashboard/OverviewStats';
import { AttentionCards } from '@/components/dashboard/AttentionCards';
import { RejectedList } from '@/components/dashboard/RejectedList';
import { RecentDocuments } from '@/components/dashboard/RecentDocuments';
import { isEditor } from '@shared';
import RoleRequestCard from '@/components/role-management/RoleRequestCard';
import {
   SuggestCategoryCard,
   SuggestionNotifications,
} from '@/components/dashboard/CategorySuggestions';

export default function Dashboard() {
   const { data: session, isPending } = useSession();
   const user = session?.user;

   const overview = trpc.dashboard.getOverview.useQuery(undefined, {
      enabled: !!session?.user,
   });

   if (isPending) return null;

   if (!session?.user) return <Navigate to="/sign-in" replace />;

   const data = overview.data;

   return (
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 mb-10.5">
         <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
               <h1 className="text-2xl font-semibold">
                  Welcome back, {user?.name || 'there'}
               </h1>
               <p className="text-sm text-muted-foreground">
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
            <h2 id="stats-heading" className="text-lg font-medium">
               Your activity
            </h2>
            <OverviewStats
               stats={data?.stats ?? null}
               isLoading={overview.isLoading}
            />
         </section>

         {isEditor(user?.globalRole) ? (
            <Link
               to="/category-settings"
               className="rounded-lg border p-4 transition-colors hover:bg-muted dark:hover:bg-background dark:border-muted flex flex-col gap-1 dark:bg-muted hover:border-primary dark:hover:border-primary"
            >
               <h3 className="text-xl font-medium">Category settings</h3>
               <p className="text-muted-foreground text-sm">
                  Add, rename or delete the categories used for documents and
                  collections
               </p>
            </Link>
         ) : (
            <SuggestCategoryCard />
         )}

         <RoleRequestCard globalRole={user?.globalRole!} />

         <section aria-labelledby="docs-heading" className="space-y-3">
            <div className="flex items-center justify-between">
               <h2 id="docs-heading" className="text-lg font-medium">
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
