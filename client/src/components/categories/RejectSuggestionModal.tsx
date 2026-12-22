import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zod-resolver';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
   rejectSuggestionFormSchema,
   SUGGESTION_REASON_MAX,
   type RejectSuggestionFormInput,
} from '@shared';
import type { PendingSuggestion } from '@/components/categories/SuggestionsSection';

export default function RejectSuggestionModal({
   suggestion,
   onClose,
}: {
   suggestion: PendingSuggestion | null;
   onClose: () => void;
}) {
   const utils = trpc.useUtils();

   const {
      register,
      handleSubmit,
      reset,
      watch,
      formState: { errors },
   } = useForm<RejectSuggestionFormInput>({
      resolver: zodResolver(rejectSuggestionFormSchema),
      defaultValues: { reason: '' },
   });

   const reasonLength = watch('reason').length;

   const rejectMutation = trpc.categories.rejectSuggestion.useMutation({
      onSuccess: () => {
         utils.categories.listSuggestions.invalidate();
         utils.dashboard.getOverview.invalidate(); // CONFIRM
         onClose();
      },
   });

   useEffect(() => {
      if (!suggestion) return;
      reset({ reason: '' });
      rejectMutation.reset();
   }, [suggestion, reset]);

   function onSubmit({ reason }: RejectSuggestionFormInput) {
      if (!suggestion || rejectMutation.isPending) return;
      rejectMutation.mutate({ id: suggestion.id, reason: reason || undefined });
   }

   return (
      <Dialog
         open={!!suggestion}
         onOpenChange={(next) =>
            !next && !rejectMutation.isPending && onClose()
         }
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg">Reject suggestion?</DialogTitle>
               <DialogDescription>
                  The person who suggested it will be notified. You can include
                  a reason, but it's optional.
               </DialogDescription>
            </DialogHeader>

            <form
               onSubmit={handleSubmit(onSubmit)}
               noValidate
               className={`space-y-4 ${rejectMutation.isPending ? 'pointer-events-none opacity-65' : ''}`}
            >
               <div className="space-y-2">
                  <Textarea
                     placeholder="Rejection reason..."
                     rows={4}
                     aria-invalid={!!errors.reason}
                     {...register('reason')}
                     className="max-h-56 overflow-y-auto wrap-anywhere"
                  />
                  <div className="flex justify-between text-sm">
                     <span className="text-error">
                        {errors.reason?.message}
                     </span>
                     {reasonLength > SUGGESTION_REASON_MAX - 50 && (
                        <span
                           className={`${reasonLength <= SUGGESTION_REASON_MAX ? 'text-muted-foreground' : 'text-error'} tabular-nums`}
                        >
                           {reasonLength}/{SUGGESTION_REASON_MAX}
                        </span>
                     )}
                  </div>
               </div>

               {rejectMutation.error && (
                  <p role="alert" className="text-sm text-error">
                     {rejectMutation.error.message}
                  </p>
               )}

               <DialogFooter>
                  <Button
                     type="button"
                     variant="outline"
                     onClick={onClose}
                     disabled={rejectMutation.isPending}
                  >
                     Cancel
                  </Button>
                  <Button
                     type="submit"
                     variant="destructive"
                     disabled={rejectMutation.isPending}
                     className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                  >
                     {rejectMutation.isPending
                        ? 'Rejecting...'
                        : 'Reject suggestion'}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}
