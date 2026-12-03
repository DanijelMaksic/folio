import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { Page } from '@shared';
import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

function PageCard({ page, documentId }: { page: Page; documentId: string }) {
   const navigate = useNavigate();

   const { detail } = useCloudinaryUrl();

   return (
      <Link
         key={page.id}
         data-testid="page-card"
         to={`/documents/${documentId}/pages/${page.pageNumber}`}
         className="group relative rounded-lg overflow-hidden transition-colors border-3 border-transparent hover:border-primary"
      >
         <img
            src={detail(page.imageUrl, 450)}
            alt={`Page ${page.pageNumber}`}
            className="w-full object-cover aspect-[3/4]"
         />
         <div className="absolute bottom-0 left-0 right-0 bg-black/50 dark:bg-black/60 text-white backdrop-blur-xs text-xs px-2 py-1.5 flex items-center justify-between gap-2">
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
      </Link>
   );
}

export default PageCard;
