import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { Page } from '@shared';
import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function PageCard({ page, documentId }: { page: Page; documentId: string }) {
   const navigate = useNavigate();

   const { detail } = useCloudinaryUrl();

   return (
      <button
         key={page.id}
         data-testid="page-card"
         onClick={() =>
            navigate(`/documents/${documentId}/pages/${page.pageNumber}`)
         }
         className="group relative rounded-lg overflow-hidden border hover:border-primary transition-colors"
      >
         <img
            src={detail(page.imageUrl, 450)}
            alt={`Page ${page.pageNumber}`}
            className="w-full object-cover aspect-[3/4]"
         />
         <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white backdrop-blur-xs text-xs px-2 py-2 flex items-center justify-between gap-2">
            <span className="text-sm">
               {' '}
               {page?.title.length > 60
                  ? `${page?.title.slice(0, 60)}...`
                  : page?.title}
            </span>
            {page.approvedTranscriptionCount > 0 && (
               <Check className="bg-primary text-primary-foreground rounded-full p-0.5 shadow-md min-w-6" />
            )}
         </div>
      </button>
   );
}

export default PageCard;
