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

const PAGE_SIZE = 9;

interface CollectionPickerProps {
   addToColPending: boolean;
   selectedId: string | null;
   error?: string;
   onClose: () => void;
   setIsCreateOpen: () => void;
   onSelect: (id: string | null) => void;
   onSave: () => void;
}

function CollectionPicker({
   addToColPending,
   error,
   onClose,
   selectedId,
   onSelect,
   setIsCreateOpen,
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
                  Add to collection
               </DialogTitle>
            </DialogHeader>

            {noCollections ? (
               <span className="text-muted-foreground">
                  You don't have any collections.{' '}
                  <button
                     type="button"
                     onClick={() => {
                        setIsCreateOpen();
                        setTimeout(onClose, 50);
                     }}
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
                  >
                     Create a collection
                  </button>{' '}
                  to get started.
               </span>
            ) : (
               <>
                  {isLoading ? (
                     <p>Loading...</p>
                  ) : (
                     <ul className="flex-wrap max-h-100 overflow-y-auto pr-1">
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
