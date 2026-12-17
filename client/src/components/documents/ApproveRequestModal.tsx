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
   applicant: string | null;
}

function ApproveRoleRequestModal({
   onClose,
   onApprove,
   isPending,
   busy,
   applicant,
}: Props) {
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
                  Approve {applicant} as editor?
               </DialogTitle>

               <DialogDescription>
                  Approving this request will give the user editor permissions
                  immediately. {applicant ?? 'Deleted user'} will be notified by
                  email.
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

export default ApproveRoleRequestModal;
