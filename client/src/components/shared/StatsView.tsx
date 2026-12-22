interface StatsViewProps {
   total: number;
   approved: number;
   needsReview: number;
   items: { label: string; value: number }[];
}

function StatsView({ total, approved, needsReview, items }: StatsViewProps) {
   const percent = total > 0 ? Math.round((approved / total) * 100) : 0;
   const reviewPercent =
      total > 0 ? Math.round((needsReview / total) * 100) : 0;
   const summary = `${approved} of ${total} pages approved${needsReview > 0 ? `, ${needsReview} awaiting review` : ''}`;

   return (
      <div className="space-y-6">
         <div className="space-y-2">
            <div className="flex justify-between text-sm">
               <span className="font-medium">Transcription progress</span>
               <span className="tabular-nums">{percent}%</span>
            </div>
            <div
               role="progressbar"
               aria-valuenow={percent}
               aria-valuemin={0}
               aria-valuemax={100}
               aria-valuetext={summary}
               className="flex h-2 w-full overflow-hidden rounded-full dark:bg-muted-foreground/20 bg-background shadow-sm"
            >
               <div
                  className="h-full bg-primary dark:bg-primary/60 transition-all"
                  style={{ width: `${percent}%` }}
               />
               {reviewPercent > 0 && (
                  <div
                     className="h-full bg-status-submitted/70 transition-all"
                     style={{ width: `${reviewPercent}%` }}
                  />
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
               <div key={label} className="rounded-lg border p-4">
                  <div className="text-2xl font-semibold tabular-nums">
                     {value}
                  </div>
                  <div className="text-sm text-muted-foreground">{label}</div>
               </div>
            ))}
         </div>
      </div>
   );
}

export default StatsView;
