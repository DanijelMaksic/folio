import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import SectionHeading from '@/components/shared/SectionHeading';
import ApproveSuggestionModal from '@/components/categories/ApproveSuggestionModal';
import RejectSuggestionModal from '@/components/categories/RejectSuggestionModal';
import { timeAgo } from '@/lib/helpers';
import { Link } from 'react-router-dom';

export type PendingSuggestion = {
   id: string;
   name: string;
   username: string | null;
   profileName: string | null;
};

export default function SuggestionsSection() {
   const { data: suggestions = [] } =
      trpc.categories.listSuggestions.useQuery();

   const [approving, setApproving] = useState<PendingSuggestion | null>(null);
   const [rejecting, setRejecting] = useState<PendingSuggestion | null>(null);

   if (suggestions.length === 0) return null;

   return (
      <section aria-labelledby="suggestions-heading" className="space-y-4">
         <SectionHeading title="Suggestions" count={suggestions.length} />

         <ul className="divide-y dark:px-3 rounded-md border bg-background dark:bg-muted dark:border-none">
            {suggestions.map((s) => (
               <li
                  key={s.id}
                  className={`flex phone-lg:flex-col ${s.reason ? 'items-start' : 'items-center phone-lg:items-start'}  gap-3 py-3 px-3 dark:px-0`}
               >
                  <div className="min-w-0 flex-1">
                     <div className="flex items-center gap-2 text-sm">
                        <p className="font-medium bg-primary text-primary-foreground rounded-full px-3 py-0.5">
                           {s.name}
                        </p>
                        <span className="text-muted-foreground"> {' • '}</span>
                        <div className="text-muted-foreground">
                           Suggested by{' '}
                           {s.username ? (
                              <Link
                                 className="text-primary underline-offset-4 hover:underline"
                                 to={`/users/${s.username}`}
                              >
                                 {s.profileName}
                              </Link>
                           ) : (
                              'a deleted user'
                           )}{' '}
                           {timeAgo(s.createdAt)}
                        </div>
                     </div>

                     {s.reason && (
                        <p className="mt-3 ml-1 mb-1 text-[1rem] whitespace-pre-wrap wrap-anywhere">
                           Reason: {s.reason}
                        </p>
                     )}
                  </div>

                  <div className="flex items-center gap-2 phone-lg:self-end">
                     <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setRejecting(s)}
                        className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                     >
                        Reject
                     </Button>

                     <Button
                        size="sm"
                        className="dark:font-semibold"
                        onClick={() => setApproving(s)}
                     >
                        Approve
                     </Button>
                  </div>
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
