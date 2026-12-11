import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import SearchBar from '@/components/shared/SearchBar';
import { trpc } from '@/lib/trpc';
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { DocumentCardMini } from '@/components/documents/DocumentCardMini';
import ModalPagination from '@/components/shared/ModalPagination';

const PAGE_SIZE = 10;

interface DocumentPickerProps {
   selectedIds: string[];
   onToggle: (id: string, wasIn: boolean) => void;
   setIsUploadOpen: () => void;
   addToColPending: boolean;
   error: string | undefined;
   onSave: () => void;
   onClose: () => void;
   toggled: Record<string, boolean>;
   collectionId: string | undefined;
}

function DocumentPicker({
   onToggle,
   selectedIds,
   setIsUploadOpen,
   error,
   addToColPending,
   onSave,
   onClose,
   toggled,
   collectionId,
}: DocumentPickerProps) {
   const [search, setSearch] = useState('');
   const [debouncedSearch, setDebouncedSearch] = useState('');
   const [page, setPage] = useState(1);

   useEffect(() => {
      const t = setTimeout(() => {
         setDebouncedSearch(search);
         setPage(1); // a new search always starts at page 1
      }, 300);
      return () => clearTimeout(t);
   }, [search]);

   const { data, isLoading } = trpc.documents.getCurrentUserDocuments.useQuery(
      {
         search: debouncedSearch || undefined,
         page,
         limit: PAGE_SIZE,
      },
      { placeholderData: (prev) => prev },
   );

   const documents = data?.documents;
   const totalPages = data?.totalPages ?? 1;
   const isSearching = debouncedSearch.length > 0;

   // "No documents at all" must not be confused with "no search results"
   const noDocuments = !isLoading && data?.totalCount === 0 && !isSearching;
   const noResults = !isLoading && documents?.length === 0 && isSearching;

   // Show the search bar only when it's useful, and never hide it mid-search
   const showSearch = search.length > 0 || totalPages > 1;

   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open) onClose();
         }}
      >
         <DialogContent className="min-w-160 max-h-160 sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  Manage collection documents
               </DialogTitle>
            </DialogHeader>

            {noDocuments ? (
               <span className="text-muted-foreground">
                  You don't have any documents.{' '}
                  <button
                     type="button"
                     onClick={() => {
                        setIsUploadOpen();
                        setTimeout(onClose, 50);
                     }}
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
                  >
                     Upload a document
                  </button>{' '}
                  to get started.
               </span>
            ) : (
               <>
                  {showSearch && (
                     <SearchBar
                        placeholder="Search your documents..."
                        value={search}
                        onChange={setSearch}
                     />
                  )}

                  {isLoading ? (
                     <p>Loading...</p>
                  ) : noResults ? (
                     <p className="text-muted-foreground">No documents found</p>
                  ) : (
                     <ul className="grid grid-cols-4 gap-3 max-h-100 overflow-y-auto pr-1">
                        {documents?.map((document) => (
                           <DocumentCardMini
                              key={document.id}
                              document={document}
                              isInCollection={
                                 document.collectionId === collectionId
                              }
                              isToggled={document.id in toggled}
                              onToggle={onToggle}
                           />
                        ))}
                     </ul>
                  )}

                  <ModalPagination
                     totalPages={totalPages}
                     page={page}
                     setPage={setPage}
                  />
               </>
            )}

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2">
               <Button variant="outline" onClick={onClose}>
                  {noDocuments ? 'Close' : 'Cancel'}
               </Button>

               {noDocuments ? null : (
                  <Button
                     onClick={onSave}
                     disabled={
                        addToColPending || Object.keys(toggled).length === 0
                     }
                     className="dark:font-semibold"
                  >
                     {addToColPending ? 'Saving...' : 'Save changes'}
                  </Button>
               )}
            </div>
         </DialogContent>
      </Dialog>
   );
}

export default DocumentPicker;
