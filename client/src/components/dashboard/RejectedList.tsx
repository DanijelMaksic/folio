import { Link } from 'react-router-dom';
import type { DashboardOverview } from '@folio/shared';

type Props = { items: DashboardOverview['rejectedTranscriptions'] };

export function RejectedList({ items }: Props) {
   return (
      <ul className="divide-y rounded-lg border px-6 py-4 transition-colors hover:bg-muted dark:hover:bg-background dark:border-muted flex flex-col gap-1 dark:bg-muted bg-background hover:border-primary dark:hover:border-primary">
         {items.map((item) => (
            <li key={item.id}>
               <Link
                  to={`/documents/${item.documentId}/pages/${item.pageNumber}?tab=transcribe`}
                  data-testid="rejected-item"
                  className="block"
               >
                  <div className="text-sm font-medium flex items-center justify-between gap-3 ">
                     <span className="text-[1rem]">
                        {item.documentTitle} · Page {item.pageNumber}
                     </span>
                     <span className="text-error border border-error px-4 py-1 rounded-full">
                        Transcription rejected
                     </span>
                  </div>
                  <p className="text-sm text-muted-foreground my-2">
                     {item.rejectionReason ? (
                        <div>
                           <span className="font-medium">
                              Rejection reason:
                           </span>{' '}
                           {item.rejectionReason}
                        </div>
                     ) : (
                        'No reason provided'
                     )}
                  </p>
               </Link>
            </li>
         ))}
      </ul>
   );
}
