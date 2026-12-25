import StatsView from '@/components/shared/StatsView';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import ActivityList from '@/components/shared/ActivityList';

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

   const { data: activity } = trpc.documents.listActivity.useQuery(
      { id: documentId, page: activityPage },
      { placeholderData: keepPreviousData },
   );

   if (isPending) return <p className="text-muted-foreground">Loading...</p>;
   if (error || !stats)
      return <p className="text-error">Could not load statistics.</p>;

   return (
      <StatsView
         total={stats.totalPages}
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
         {' '}
         <ActivityList
            data={activity}
            page={activityPage}
            onPageChange={setActivityPage}
         />
      </StatsView>
   );
}

export default StatisticsTab;
