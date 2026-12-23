import StatsView from '@/components/shared/StatsView';
import { trpc } from '@/lib/trpc';

function StatisticsTab({ documentId }: { documentId: string }) {
   const {
      data: stats,
      isPending,
      error,
   } = trpc.documents.getStats.useQuery(
      { id: documentId },
      { enabled: !!documentId },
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
         ]}
      />
   );
}

export default StatisticsTab;
