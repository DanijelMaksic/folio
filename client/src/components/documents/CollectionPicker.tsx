import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { CollectionCardMini } from '@/components/collections/CollectionCardMini';
import ModalPagination from '@/components/shared/ModalPagination';
import NoCollections from '@/components/shared/NoCollections';
import { CollectionPickerSkeleton } from '@/components/shared/Skeletons';

const PAGE_SIZE = 9;

interface CollectionPickerProps {
   addToColPending: boolean;
   selectedId: string | null;
   error?: string;
   onClose: () => void;
   onOpenCreateCollection: () => void;
   onSelect: (id: string | null) => void;
   onSave: () => void;
}

function CollectionPicker({
   addToColPending,
   error,
   onClose,
   selectedId,
   onSelect,
   onOpenCreateCollection,
   onSave,
}: CollectionPickerProps) {
   const [page, setPage] = useState(1);

   const { data, isLoading } =
      trpc.collections.getCurrentUserCollections.useQuery(
         {
            page,
            limit: PAGE_SIZE,
         },
         { placeholderData: (prev) => prev },
      );

   const collections = data?.collections;
   const totalPages = data?.totalPages ?? 1;

   const noCollections = !isLoading && data?.totalCount === 0;

   const [animateIn] = useState(isLoading);

   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open) onClose();
         }}
      >
         <DialogContent className="min-w-160 max-h-160 phone-lg:min-w-0 sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  Add to collection
               </DialogTitle>
            </DialogHeader>

            {noCollections ? (
               <div className="mt-4 mb-6">
                  <NoCollections
                     onOpenCreateCollection={onOpenCreateCollection}
                  />
               </div>
            ) : (
               <div className="my-2">
                  {isLoading ? (
                     <CollectionPickerSkeleton />
                  ) : (
                     <ul
                        className={`scrollbar flex-wrap max-h-100 overflow-y-auto pr-1 ${animateIn ? 'page-enter' : ''}`}
                     >
                        {collections?.map((collection) => (
                           <CollectionCardMini
                              collection={collection}
                              key={collection.id}
                              onSelect={onSelect}
                              selectedId={selectedId}
                           />
                        ))}
                     </ul>
                  )}

                  <div className="mt-4">
                     <ModalPagination
                        totalPages={totalPages}
                        page={page}
                        setPage={setPage}
                     />
                  </div>
               </div>
            )}

            {error && <p className="text-sm text-error">{error}</p>}

            <div className="flex justify-end gap-2">
               <Button variant="outline" onClick={onClose}>
                  {noCollections ? 'Close' : 'Cancel'}
               </Button>

               {noCollections ? null : (
                  <Button
                     onClick={onSave}
                     disabled={addToColPending}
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

export default CollectionPicker;
