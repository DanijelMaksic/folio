import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zod-resolver';
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogHeader,
   DialogFooter,
   DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { RejectFormInput, rejectFormSchema } from '@shared';
import { Button } from '@/components/ui/button';

interface ProcessParams {
   isPending: boolean;
   busy: boolean;
   onClose: () => void;
   onReject: (values: RejectFormInput) => void;
}

function RejectTranscriptionModal({
   isPending,
   onClose,
   onReject,
   busy,
}: ProcessParams) {
   const {
      register,
      handleSubmit,
      watch,
      formState: { errors },
   } = useForm<RejectFormInput>({
      resolver: zodResolver(rejectFormSchema),
      defaultValues: { reason: '' },
   });

   const reasonLength = watch('reason').length;

   return (
      <Dialog
         open
         onOpenChange={(next) => {
            if (!next && !isPending) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg">
                  Are you sure you want to reject this transcription?
               </DialogTitle>
               <DialogDescription>
                  This will send the transcription back to its author, who can
                  edit and resubmit it.
               </DialogDescription>
            </DialogHeader>

            <form
               onSubmit={handleSubmit(onReject)}
               className={`space-y-4 ${isPending ? 'pointer-events-none opacity-65' : ''}`}
               noValidate
            >
               <Textarea
                  placeholder="Rejection reason..."
                  rows={4}
                  aria-invalid={!!errors.reason}
                  {...register('reason')}
                  className="max-h-66 overflow-y-auto wrap-anywhere bg-background/50!"
               />
               <div className="flex justify-between text-sm">
                  <p className="text-destructive">{errors?.reason?.message}</p>

                  {reasonLength > 900 && (
                     <span
                        className={`${reasonLength! <= 1000 ? 'text-muted-foreground' : 'text-destructive'} tabular-nums`}
                     >
                        {reasonLength}/1000
                     </span>
                  )}
               </div>

               <DialogFooter>
                  <Button type="button" variant="outline" onClick={onClose}>
                     Cancel
                  </Button>

                  <Button
                     type="submit"
                     variant="destructive"
                     disabled={isPending || busy}
                     className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                  >
                     {isPending ? 'Rejecting...' : 'Reject'}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}

export default RejectTranscriptionModal;
