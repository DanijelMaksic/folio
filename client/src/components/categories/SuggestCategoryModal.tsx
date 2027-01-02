import { useEffect, useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
   SUGGESTION_REASON_MAX,
   suggestCategorySchema,
   type SuggestCategoryInput,
} from '@shared';

interface SuggestCategoryModalProps {
   open: boolean;
   onClose: () => void;
}

function SuggestCategoryModal({ open, onClose }: SuggestCategoryModalProps) {
   const [submitted, setSubmitted] = useState(false);

   const {
      register,
      handleSubmit,
      reset,
      watch,
      formState: { errors },
   } = useForm<SuggestCategoryInput>({
      resolver: zodResolver(suggestCategorySchema),
      defaultValues: { name: '', reason: '' },
   });

   const reasonLength = watch('reason')?.length ?? 0;

   const suggest = trpc.categories.suggest.useMutation({
      onSuccess: () => setSubmitted(true),
   });

   useEffect(() => {
      if (!open) return;
      reset({ name: '', reason: '' });
      suggest.reset();
      setSubmitted(false);
   }, [open, reset]);

   function onSubmit(values: SuggestCategoryInput) {
      if (suggest.isPending) return;
      suggest.mutate({ name: values.name, reason: values.reason || undefined });
   }

   return (
      <Dialog
         open={open}
         onOpenChange={(next) => {
            if (!next && !suggest.isPending) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg">Suggest a category</DialogTitle>
               <DialogDescription>
                  {submitted
                     ? 'Thanks. An editor will review your suggestion, and you will be notified of the result.'
                     : "Can't find a category that fits? An editor will review your suggestion before it is added."}
               </DialogDescription>
            </DialogHeader>

            {submitted ? (
               <DialogFooter>
                  <Button type="button" onClick={onClose}>
                     Close
                  </Button>
               </DialogFooter>
            ) : (
               <form
                  onSubmit={handleSubmit(onSubmit)}
                  className={`space-y-4 ${suggest.isPending ? 'pointer-events-none opacity-65' : ''}`}
                  noValidate
               >
                  <div className="space-y-2">
                     <Label htmlFor="suggest-name">Category name</Label>
                     <Input
                        id="suggest-name"
                        autoComplete="off"
                        aria-invalid={!!errors.name}
                        {...register('name')}
                     />
                     {errors.name && (
                        <p className="text-sm text-error">
                           {errors.name.message}
                        </p>
                     )}
                  </div>

                  <div className="space-y-2">
                     <Label htmlFor="suggest-reason">
                        Why does it fit?{' '}
                        <span className="font-normal text-muted-foreground">
                           (optional)
                        </span>
                     </Label>
                     <Textarea
                        id="suggest-reason"
                        rows={3}
                        aria-invalid={!!errors.reason}
                        {...register('reason')}
                        className="max-h-56 overflow-y-auto wrap-anywhere scrollbar"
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

                  {suggest.error && (
                     <p role="alert" className="text-sm text-error">
                        {suggest.error.message}
                     </p>
                  )}

                  <DialogFooter>
                     <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        disabled={suggest.isPending}
                     >
                        Cancel
                     </Button>
                     <Button
                        type="submit"
                        className="dark:font-semibold"
                        disabled={suggest.isPending}
                     >
                        {suggest.isPending ? 'Sending...' : 'Send suggestion'}
                     </Button>
                  </DialogFooter>
               </form>
            )}
         </DialogContent>
      </Dialog>
   );
}

export default SuggestCategoryModal;
