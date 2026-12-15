import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogFooter,
   DialogHeader,
   DialogDescription,
   DialogTitle,
} from '@/components/ui/dialog';

interface Props {
   onClose: () => void;
   onApprove: () => void;
   isPending: boolean;
   busy: boolean;
}

function ApproveModal({ onClose, onApprove, isPending, busy }: Props) {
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
                  Are you sure you want to approve this transcription?
               </DialogTitle>

               <DialogDescription>
                  Approving this transcription will ...
               </DialogDescription>
            </DialogHeader>

            <DialogFooter>
               <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
               </Button>

               <Button
                  type="submit"
                  disabled={isPending || busy}
                  onClick={onApprove}
               >
                  {isPending ? 'Approving...' : 'Approve'}
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}

export default ApproveModal;
