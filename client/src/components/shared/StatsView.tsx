import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface StatsViewProps {
   total: number;
   approved: number;
   needsReview: number;
   items: { label: string; value: number }[];
   children: ReactNode;
   className?: string;
}

function StatsView({
   total,
   approved,
   needsReview,
   items,
   className,
   children,
}: StatsViewProps) {
   const percent = total > 0 ? Math.round((approved / total) * 100) : 0;
   const summary = `${approved} of ${total} pages approved${needsReview > 0 ? `, ${needsReview} awaiting review` : ''}`;

   const segments = [
      {
         key: 'approved',
         value: approved,
         color: 'bg-primary dark:bg-primary/60',
      },
      { key: 'review', value: needsReview, color: 'bg-status-submitted/70' },
      {
         key: 'notDone',
         value: Math.max(total - approved - needsReview, 0),
         color: 'bg-muted-foreground/30',
      },
   ];

   return (
      <div
         className={cn(
            'grid grid-cols-[1fr_0fr_1fr] tablet:grid-cols-1 tablet:gap-5 gap-10 tablet:mt-2',
            className,
         )}
      >
         {' '}
         <div className="space-y-8">
            <div className="space-y-2">
               <div className="flex justify-between text-lg">
                  <h2 className="font-medium">Transcription progress</h2>
                  <span className="tabular-nums">{percent}%</span>
               </div>
               <div
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuetext={summary}
                  title={summary}
                  className="flex h-3 w-full gap-0.75 overflow-hidden rounded-full"
               >
                  {total === 0 ? (
                     <span className="flex-1 bg-muted-foreground/30" />
                  ) : (
                     segments
                        .filter((s) => s.value > 0)
                        .map((s) => (
                           <span
                              key={s.key}
                              className={`${s.color} transition-all`}
                              style={{ flexGrow: s.value }}
                           />
                        ))
                  )}
               </div>

               <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <li className="flex items-center gap-1.5">
                     <span className="size-2.5 rounded-full bg-primary dark:bg-primary/60" />
                     Approved
                  </li>
                  <li className="flex items-center gap-1.5">
                     <span className="size-2.5 rounded-full bg-status-submitted/80" />
                     Awaiting review
                  </li>
                  <li className="flex items-center gap-1.5">
                     <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                     Not done
                  </li>
               </ul>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
               {items.map(({ label, value }) => (
                  <div
                     key={label}
                     className="rounded-lg border dark:border-none bg-background dark:bg-muted p-4"
                  >
                     <div className="text-2xl font-semibold tabular-nums">
                        {value}
                     </div>
                     <div className="text-sm text-muted-foreground">
                        {label}
                     </div>
                  </div>
               ))}
            </div>
         </div>
         <span className="border-l tablet:border-none"></span>
         <div className="min-w-0 space-y-2">
            <h2 className="font-medium text-lg">Recent activity</h2>
            {children}
         </div>
      </div>
   );
}

export default StatsView;
