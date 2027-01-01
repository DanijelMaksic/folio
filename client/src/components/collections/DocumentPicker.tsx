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
import NoDocuments from '@/components/shared/NoDocuments';
import { SearchX } from 'lucide-react';
import { DocumentPickerSkeleton } from '@/components/shared/Skeletons';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 8;

interface Props {
   onToggle: (id: string, wasIn: boolean) => void;
   onOpenUploadModal: () => void;
   addToColPending: boolean;
   error: string | undefined;
   onSave: () => void;
   onClose: () => void;
   toggled: Record<string, boolean>;
   collectionId: string | undefined;
}

function DocumentPicker({
   onToggle,
   onOpenUploadModal,
   error,
   addToColPending,
   onSave,
   onClose,
   toggled,
   collectionId,
}: Props) {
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
   const [animateIn] = useState(isLoading);

   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open) onClose();
         }}
      >
         <DialogContent className="min-w-160 max-h-160 sm:max-w-md phone-lg:min-w-0 gap-4">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  Manage collection documents
               </DialogTitle>
            </DialogHeader>

            {noDocuments ? (
               <div className="mt-4 mb-6">
                  <NoDocuments onOpenUploadModal={onOpenUploadModal} />
               </div>
            ) : (
               <>
                  <SearchBar
                     placeholder="Search your documents..."
                     value={search}
                     onChange={setSearch}
                     type="doc-picker"
                  />

                  {isLoading ? (
                     <DocumentPickerSkeleton />
                  ) : noResults ? (
                     <div
                        className={`flex flex-col items-center text-stone-500 mb-18 mt-8.5 ${animateIn ? 'page-enter' : ''}`}
                     >
                        {' '}
                        <SearchX
                           size={90}
                           strokeWidth={1.2}
                           className="text-stone-400 dark:text-stone-700"
                        />
                        <span>No results found for your search</span>
                     </div>
                  ) : (
                     <ul
                        className={cn(
                           'scrollbar grid grid-cols-4 phone-lg:grid-cols-3 phone:grid-cols-2 gap-3 overflow-y-auto pr-2 max-h-90',
                           animateIn && 'page-enter',
                        )}
                     >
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

            {error && <p className="text-sm text-error">{error}</p>}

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
