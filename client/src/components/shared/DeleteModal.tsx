import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';

interface DeleteModalProps {
   heading: string;
   error?: string;
   isPending: boolean;
   onDelete: () => void;
   onClose: () => void;
}

function DeleteModal({
   heading,
   error,
   isPending,
   onDelete,
   onClose,
}: DeleteModalProps) {
   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  {heading}
               </DialogTitle>
            </DialogHeader>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2">
               <Button
                  variant="outline"
                  onClick={() => {
                     onClose();
                  }}
               >
                  Cancel
               </Button>

               <Button
                  onClick={onDelete}
                  variant="destructive"
                  disabled={isPending}
                  className="dark:bg-destructive dark:text-destructive-foreground dark:hover:bg-destructive-hover"
               >
                  {isPending ? 'Deleting...' : 'Delete'}
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}

export default DeleteModal;
