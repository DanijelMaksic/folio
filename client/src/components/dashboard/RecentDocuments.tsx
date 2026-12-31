import type { DashboardOverview } from '@folio/shared';
import { DocumentCard } from '@/components/documents/DocumentCard';

type Props = {
   documents: DashboardOverview['recentDocuments'];
   isLoading: boolean;
};

export function RecentDocuments({ documents, isLoading }: Props) {
   if (isLoading) {
      return (
         <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
               <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-lg border bg-muted"
               />
            ))}
         </div>
      );
   }

   return (
      <div className="grid grid-cols-5 tablet:grid-cols-3 phone-lg:grid-cols-2 phone:grid-cols-1 gap-3 mx-8">
         {documents.map((doc) => (
            <DocumentCard key={doc.id} document={doc} type="user-page" />
         ))}
      </div>
   );
}
