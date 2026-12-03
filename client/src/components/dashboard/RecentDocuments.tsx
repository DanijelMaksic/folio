import { Link } from 'react-router-dom';
import type { DashboardOverview } from '@folio/shared';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';

type Props = {
   documents: DashboardOverview['recentDocuments'];
   isLoading: boolean;
};

export function RecentDocuments({ documents, isLoading }: Props) {
   const { detail } = useCloudinaryUrl();

   if (isLoading) {
      return (
         <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
               <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-lg border bg-muted"
               />
            ))}
         </div>
      );
   }

   if (documents.length === 0) {
      return (
         <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
            You haven't uploaded any documents yet.
         </p>
      );
   }

   return (
      <div className="grid grid-cols-4 gap-3">
         {documents.map((doc) => (
            <Link
               key={doc.id}
               to={`/documents/${doc.id}`}
               data-testid="dashboard-document"
               className="overflow-hidden rounded-lg border transition hover:bg-muted hover:border-primary group"
            >
               <div className="relative aspect-[3/4] bg-muted">
                  {doc.coverImageUrl ? (
                     <img
                        src={detail(doc.coverImageUrl, 200)}
                        alt=""
                        className="h-full w-full object-cover"
                     />
                  ) : null}
                  <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15 dark:group-hover:bg-black/30" />
               </div>
               <div className="p-2">
                  <p className="truncate text-sm font-medium">{doc.title}</p>
                  <p className="text-xs text-muted-foreground">
                     {doc.status === 'processing'
                        ? 'Processing…'
                        : `${doc.pageCount} ${doc.pageCount === 1 ? 'page' : 'pages'}`}
                  </p>
               </div>
            </Link>
         ))}
      </div>
   );
}
