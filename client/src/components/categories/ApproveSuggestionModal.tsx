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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
   approveSuggestionFormSchema,
   type ApproveSuggestionFormInput,
} from '@shared';
import type { PendingSuggestion } from '@/components/categories/SuggestionsSection';

export default function ApproveSuggestionModal({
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
      formState: { errors },
   } = useForm<ApproveSuggestionFormInput>({
      resolver: zodResolver(approveSuggestionFormSchema),
      defaultValues: { name: '' },
   });

   const approve = trpc.categories.approveSuggestion.useMutation({
      onSuccess: () => {
         utils.categories.listSuggestions.invalidate();
         utils.categories.list.invalidate();
         utils.dashboard.getOverview.invalidate(); // CONFIRM
         onClose();
      },
   });

   useEffect(() => {
      if (!suggestion) return;
      reset({ name: suggestion.name });
      approve.reset();
   }, [suggestion, reset]);

   function onSubmit({ name }: ApproveSuggestionFormInput) {
      if (!suggestion || approve.isPending) return;
      approve.mutate({ id: suggestion.id, name });
   }

   return (
      <Dialog
         open={!!suggestion}
         onOpenChange={(next) => !next && !approve.isPending && onClose()}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg">
                  Approve suggestion?
               </DialogTitle>
               <DialogDescription>
                  This adds the category and notifies the person who suggested
                  it. You can change the name first.
               </DialogDescription>
            </DialogHeader>

            <form
               onSubmit={handleSubmit(onSubmit)}
               noValidate
               className={`space-y-4 ${approve.isPending ? 'pointer-events-none opacity-65' : ''}`}
            >
               <div className="space-y-2">
                  <Label htmlFor="approve-name">Category name</Label>
                  <Input
                     id="approve-name"
                     autoComplete="off"
                     maxLength={40}
                     aria-invalid={!!errors.name}
                     {...register('name')}
                  />
                  {errors.name && (
                     <p className="text-sm text-error">{errors.name.message}</p>
                  )}
               </div>

               {approve.error && (
                  <p role="alert" className="text-sm text-error">
                     {approve.error.message}
                  </p>
               )}

               <DialogFooter>
                  <Button
                     type="button"
                     variant="outline"
                     onClick={onClose}
                     disabled={approve.isPending}
                  >
                     Cancel
                  </Button>
                  <Button
                     type="submit"
                     className="dark:font-semibold"
                     disabled={approve.isPending}
                  >
                     {approve.isPending ? 'Approving...' : 'Approve'}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}
