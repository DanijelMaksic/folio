import { CollectionTabsProps } from '@/components/collections/CollectionTabs';
import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import UploadDocumentModal from '@/pages/UploadDocumentModal';
import { Layers } from 'lucide-react';
import { useState } from 'react';

function CollectionDocumentsTab({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   page,
   totalPages,
   onPageChange,
   isMyCollection,
}: CollectionTabsProps) {
   const [isUploadOpen, setIsUploadOpen] = useState(false);

   return (
      <div className="space-y-4">
         {isLoadingDocs ? (
            <p className="text-muted-foreground">Loading documents...</p>
         ) : !displayedDocuments?.length ? (
            <div className="text-muted-foreground">
               {search && status !== 'all-documents' ? (
                  'No documents match your search and filter'
               ) : search ? (
                  `No results found for your search`
               ) : status !== 'all-documents' ? (
                  'No documents match this filter'
               ) : (
                  <div className="flex flex-col items-center justify-center mt-25 gap-3">
                     <Layers
                        size={120}
                        strokeWidth={1}
                        className="text-stone-400 dark:text-stone-600"
                     />

                     <div className="flex flex-col items-center text-[1rem] dark:text-stone-500">
                        <span>This collection is empty</span>
                        {isMyCollection && (
                           <div>
                              {' '}
                              <button
                                 type="button"
                                 onClick={() => setIsUploadOpen(true)}
                                 className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                              >
                                 Upload a document
                              </button>
                              <span> and save it to see it here</span>
                           </div>
                        )}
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

         {isUploadOpen && (
            <UploadDocumentModal
               onClose={() => setIsUploadOpen(false)}
               isLoading={isLoadingDocs}
            />
         )}
      </div>
   );
}

export default CollectionDocumentsTab;
