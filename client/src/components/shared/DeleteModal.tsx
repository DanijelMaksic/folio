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
                  disabled={isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive-hover"
               >
                  {isPending ? 'Deleting...' : 'Delete'}
               </Button>
            </div>
         </DialogContent>
      </Dialog>
   );
}

export default DeleteModal;
