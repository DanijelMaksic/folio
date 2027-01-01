import type { ContributionStats } from '@folio/shared';

type Props = { stats: ContributionStats | null; isLoading: boolean };

export function OverviewStats({ stats, isLoading }: Props) {
   if (isLoading || !stats) {
      return <div className="h-40 animate-pulse rounded-lg border bg-muted" />;
   }

   const segments = [
      {
         label: 'Approved',
         value: stats.approved,
         color: 'bg-primary dark:bg-primary/60',
      },
      {
         label: 'Awaiting review',
         value: stats.submitted,
         color: 'bg-status-submitted/70',
      },
      {
         label: stats.drafts === 1 ? 'Draft' : 'Drafts',
         value: stats.drafts,
         color: 'bg-muted-foreground/40',
      },
      {
         label: 'Rejected',
         value: stats.rejected,
         color: 'bg-status-rejected/80',
      },
   ];

   const total = segments.reduce((sum, s) => sum + s.value, 0);

   return (
      <div className="space-y-4 rounded-lg border bg-background p-5 dark:border-none dark:bg-muted">
         <div
            className={`flex flex-wrap items-end justify-between gap-4 ${total === 0 ? 'phone:hidden' : ''}`}
         >
            <p>
               <span className="text-4xl font-semibold tabular-nums">
                  {total}
               </span>{' '}
               <span className="text-muted-foreground ml-1">
                  {total === 1 ? 'transcription' : 'transcriptions'}
               </span>
            </p>
            <p className="text-sm text-muted-foreground">
               {stats.documentsUploaded}{' '}
               {stats.documentsUploaded === 1 ? 'document' : 'documents'}{' '}
               uploaded
            </p>
         </div>

         {total === 0 ? (
            <div>
               <p className="font-medium">No transcriptions yet</p>
               <p className="text-sm text-muted-foreground">
                  Your progress will appear here
               </p>
            </div>
         ) : (
            <>
               <div
                  aria-hidden="true"
                  className="flex h-3 gap-0.75 overflow-hidden rounded-full"
               >
                  {segments
                     .filter((s) => s.value > 0)
                     .map((s) => (
                        <span
                           key={s.label}
                           className={s.color}
                           style={{ flexGrow: s.value }}
                        />
                     ))}
               </div>

               <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {segments.map((s) => (
                     <li key={s.label} className="flex items-center gap-2">
                        <span className={`size-2.5 rounded-full ${s.color}`} />
                        <span className="text-muted-foreground">{s.label}</span>
                        <span className="font-medium tabular-nums">
                           {s.value}
                        </span>
                     </li>
                  ))}
               </ul>
            </>
         )}
      </div>
   );
}
