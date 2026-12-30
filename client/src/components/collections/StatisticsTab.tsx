import StatsView from '@/components/shared/StatsView';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import ActivityList from '@/components/shared/ActivityList';
import {
   ActivityListSkeleton,
   StatsSkeleton,
} from '@/components/shared/Skeletons';

function StatisticsTab({ collectionId }: { collectionId: string }) {
   const {
      data: stats,
      isPending,
      error,
   } = trpc.collections.getStats.useQuery(
      { id: collectionId },
      { enabled: !!collectionId },
   );

   const [activityPage, setActivityPage] = useState(1);

   const { data: activity, isPending: isActivityPending } =
      trpc.collections.listActivity.useQuery(
         { id: collectionId, page: activityPage },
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
         approved={stats.transcribedPages}
         className={animateStats ? 'page-enter' : undefined}
         needsReview={stats.submittedPages}
         items={[
            {
               label: stats.totalDocuments === 1 ? 'Document' : 'Documents',
               value: stats.totalDocuments,
            },
            {
               label:
                  stats.transcribedDocuments === 1
                     ? 'Transcribed document'
                     : 'Transcribed documents',
               value: stats.transcribedDocuments,
            },
            {
               label:
                  stats.transcribedPages === 1
                     ? 'Transcribed page'
                     : 'Transcribed pages',
               value: stats.transcribedPages,
            },
            { label: 'Awaiting review', value: stats.submittedPages },
            { label: 'Not started', value: stats.notStartedPages },
            {
               label: stats.contributors === 1 ? 'Contributor' : 'Contributors',
               value: stats.contributors,
            },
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
                  showDocumentTitle
               />
            </div>
         )}
      </StatsView>
   );
}

export default StatisticsTab;
