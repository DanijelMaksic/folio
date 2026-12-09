import { CollectionTabsProps } from '@/components/collections/CollectionTabs';
import DocumentPicker from '@/components/collections/DocumentPicker';
import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import { Layers } from 'lucide-react';
import { useParams } from 'react-router-dom';

function CollectionDocumentsTab({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   page,
   totalPages,
   onPageChange,
   selectedIds,
   isMyCollection,
   setIsPickerOpen,
   collectionError,
   isPickerOpen,
}: CollectionTabsProps) {
   const { id: collectionId } = useParams<{ id: string }>();

   // const handlePickerOpen = () => {
   //    setSelectedDocumentId(document?.collectionId ?? null);
   //    setIsPickerOpen(true);
   // };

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
                                 onClick={() => setIsPickerOpen(true)}
                                 className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                              >
                                 Save a document
                              </button>
                              <span> to see it here</span>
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

         {isPickerOpen && (
            <DocumentPicker
               selectedIds={selectedIds}
               onToggle={handleToggle}
               error={collectionError}
               addToColPending={addDocuments.isPending}
               onSave={() =>
                  addDocuments.mutate({
                     collectionId: collectionId!,
                     documentIds: selectedIds,
                  })
               }
               onClose={handleClose}
               setIsUploadOpen={setIsUploadOpen}
            />
         )}
      </div>
   );
}

export default CollectionDocumentsTab;
