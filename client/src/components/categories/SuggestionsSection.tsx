import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import SectionHeading from '@/components/shared/SectionHeading';
import ApproveSuggestionModal from '@/components/categories/ApproveSuggestionModal';
import RejectSuggestionModal from '@/components/categories/RejectSuggestionModal';
import { timeAgo } from '@/lib/helpers';

export type PendingSuggestion = {
   id: string;
   name: string;
   username: string | null;
};

export default function SuggestionsSection() {
   const { data: suggestions = [] } =
      trpc.categories.listSuggestions.useQuery();
   const [approving, setApproving] = useState<PendingSuggestion | null>(null);
   const [rejecting, setRejecting] = useState<PendingSuggestion | null>(null);

   if (suggestions.length === 0) return null;

   return (
      <section aria-labelledby="suggestions-heading" className="space-y-3">
         <SectionHeading title="Suggestions" count={suggestions.length} />

         <ul className="divide-y rounded-md border bg-background dark:bg-input/20">
            {suggestions.map((s) => (
               <li key={s.id} className="flex items-start gap-3 p-3">
                  <div className="min-w-0 flex-1">
                     <p className="font-medium wrap-anywhere">{s.name}</p>
                     <p className="text-sm text-muted-foreground">
                        Suggested by{' '}
                        {s.username ? `@${s.username}` : 'a deleted user'}{' '}
                        {timeAgo(s.createdAt)}
                     </p>
                     {s.reason && (
                        <p className="mt-1 text-sm whitespace-pre-wrap wrap-anywhere">
                           {s.reason}
                        </p>
                     )}
                  </div>
                  <Button
                     size="sm"
                     className="dark:font-semibold"
                     onClick={() => setApproving(s)}
                  >
                     Approve
                  </Button>
                  <Button
                     size="sm"
                     variant="destructive"
                     onClick={() => setRejecting(s)}
                     className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                  >
                     Reject
                  </Button>
               </li>
            ))}
         </ul>

         <ApproveSuggestionModal
            suggestion={approving}
            onClose={() => setApproving(null)}
         />
         <RejectSuggestionModal
            suggestion={rejecting}
            onClose={() => setRejecting(null)}
         />
      </section>
   );
}
