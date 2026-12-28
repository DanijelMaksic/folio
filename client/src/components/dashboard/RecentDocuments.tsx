import { Link } from 'react-router-dom';
import type { DashboardOverview } from '@folio/shared';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { Files } from 'lucide-react';
import { useState } from 'react';
import { DocumentCard } from '@/components/documents/DocumentCard';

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

   return (
      <div className="grid grid-cols-5 gap-3">
         {documents.map((doc) => (
            <DocumentCard key={doc.id} document={doc} type="user-page" />
         ))}
      </div>
   );
}
