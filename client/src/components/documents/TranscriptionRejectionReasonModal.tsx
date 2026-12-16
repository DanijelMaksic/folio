import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogHeader,
   DialogTitle,
   DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

function TranscriptionRejectionReasonModal({
   rejectionReason,
   onClose,
}: {
   rejectionReason: string;
   onClose: () => void;
}) {
   return (
      <Dialog
         open
         onOpenChange={(next) => {
            if (!next) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg">Rejection reason</DialogTitle>
               <DialogDescription>
                  A reviewer rejected this transcription. You can edit it and
                  submit it again.
               </DialogDescription>
            </DialogHeader>
            <Label aria-labelledby="rejection-label">Reviewer's feedback</Label>
            <p
               id="rejection-label"
               className="text-sm border border-destructive dark:border-red-800 mt-1 rounded-sm px-4 py-2 mb-4 shrink-0 max-h-24 overflow-y-auto whitespace-pre-wrap wrap-anywhere"
            >
               {rejectionReason}
            </p>

            <DialogFooter>
               <Button type="button" variant="outline" onClick={onClose}>
                  Close
               </Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}

export default TranscriptionRejectionReasonModal;
