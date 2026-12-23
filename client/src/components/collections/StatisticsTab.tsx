import StatsView from '@/components/shared/StatsView';
import { trpc } from '@/lib/trpc';

function StatisticsTab({ collectionId }: { collectionId: string }) {
   const {
      data: stats,
      isPending,
      error,
   } = trpc.collections.getStats.useQuery(
      { id: collectionId },
      { enabled: !!collectionId },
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
      />
   );
}

export default StatisticsTab;
