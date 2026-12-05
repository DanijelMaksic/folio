import { CollectionTabsProps } from '@/components/collections/CollectionTabs';
import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import { Layers } from 'lucide-react';

function CollectionDocumentsTab({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   page,
   totalPages,
   onPageChange,
}: CollectionTabsProps) {
   return (
      <div className="space-y-4">
         {isLoadingDocs ? (
            <p className="text-muted-foreground">Loading documents...</p>
         ) : !displayedDocuments?.length ? (
            <div className="text-muted-foreground">
               {search && status !== 'all-documents' ? (
                  'No documents match your search and filter.'
               ) : search ? (
                  `No results found for your search.`
               ) : status !== 'all-documents' ? (
                  'No documents match this filter.'
               ) : (
                  <div className="flex flex-col items-center justify-center mt-10 gap-3">
                     <Layers
                        size={120}
                        strokeWidth={1}
                        className="text-stone-400 dark:text-stone-600"
                     />

                     <div className="flex flex-col items-center text-[1rem]">
                        <span>Your collection is empty</span>
                        <div>
                           <button
                              type="button"
                              // onClick={onAddDocuments}
                              className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                           >
                              Upload a document
                           </button>
                           <span> to get started.</span>
                        </div>
                     </div>
                  </div>
               )}
            </div>
         ) : (
            <div className="grid grid-cols-5 gap-4 transition-opacity duration-150">
               {displayedDocuments.map((document) => (
                  <DocumentCard document={document} key={document.id} />
               ))}
            </div>
         )}

         {!!displayedDocuments?.length && (
            <AppPagination
               currentPage={page}
               totalPages={totalPages}
               onPageChange={onPageChange}
            />
         )}
      </div>
   );
}

export default CollectionDocumentsTab;
