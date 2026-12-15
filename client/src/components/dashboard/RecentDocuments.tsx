import { Link } from 'react-router-dom';
import type { DashboardOverview } from '@folio/shared';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { Files, Library } from 'lucide-react';
import NoDocuments from '@/components/shared/NoDocuments';
import UploadDocumentModal from '@/pages/UploadDocumentModal';
import { useState } from 'react';

type Props = {
   documents: DashboardOverview['recentDocuments'];
   isLoading: boolean;
};

export function RecentDocuments({ documents, isLoading }: Props) {
   const { detail } = useCloudinaryUrl();

   const [isUploadOpen, setIsUploadOpen] = useState(false);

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
         <>
            <NoDocuments onOpenUploadModal={() => setIsUploadOpen(true)} />
            {isUploadOpen && (
               <UploadDocumentModal
                  onClose={() => setIsUploadOpen(false)}
                  isLoading={isLoading}
               />
            )}
         </>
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
               <div className="relative aspect-[3/4] bg-muted shadow-sm">
                  {doc.coverImageUrl ? (
                     <img
                        src={detail(doc.coverImageUrl, 200)}
                        alt=""
                        className="h-full w-full object-cover"
                     />
                  ) : (
                     <div className="absolute inset-0 bg-stone-50 dark:bg-stone-900 flex flex-col justify-center">
                        <div className="flex flex-col items-center gap-1">
                           <Files
                              size={60}
                              strokeWidth={1.2}
                              className="text-stone-400/50 dark:text-stone-700"
                           />
                           <span className="font-bold text-sm uppercase text-stone-500/50 dark:text-stone-600">
                              No pages
                           </span>
                        </div>
                     </div>
                  )}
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
