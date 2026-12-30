import StatsView from '@/components/shared/StatsView';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import ActivityList from '@/components/shared/ActivityList';
import {
   ActivityListSkeleton,
   StatsSkeleton,
} from '@/components/shared/Skeletons';

function StatisticsTab({ documentId }: { documentId: string }) {
   const {
      data: stats,
      isPending,
      error,
   } = trpc.documents.getStats.useQuery(
      { id: documentId },
      { enabled: !!documentId },
   );

   const [activityPage, setActivityPage] = useState(1);

   const { data: activity, isPending: isActivityPending } =
      trpc.documents.listActivity.useQuery(
         { id: documentId, page: activityPage },
         { placeholderData: keepPreviousData },
      );

   const [animateStats] = useState(isPending);
   const [animateActivity] = useState(isActivityPending);

   if (isPending) return <StatsSkeleton />;

   if (error || !stats)
      return <p className="text-error">Could not load statistics.</p>;

   return (
      <StatsView
         total={stats.totalPages}
         className={animateStats ? 'page-enter' : undefined}
         approved={stats.transcribedPages}
         needsReview={stats.submittedPages}
         items={[
            {
               label: stats.totalPages === 1 ? 'Page' : 'Pages',
               value: stats.totalPages,
            },
            { label: 'Transcribed', value: stats.transcribedPages },
            { label: 'Awaiting review', value: stats.submittedPages },
            { label: 'Not started', value: stats.notStartedPages },
            {
               label: stats.contributors === 1 ? 'Contributor' : 'Contributors',
               value: stats.contributors,
            },
            { label: stats.notes === 1 ? 'Note' : 'Notes', value: stats.notes },
         ]}
      >
         {isActivityPending ? (
            <ActivityListSkeleton />
         ) : (
            <div className={animateActivity ? 'page-enter' : undefined}>
               <ActivityList
                  data={activity}
                  page={activityPage}
                  onPageChange={setActivityPage}
               />
            </div>
         )}
      </StatsView>
   );
}

export default StatisticsTab;
