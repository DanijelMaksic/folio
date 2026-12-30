import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { EditFormInput, editFormSchema } from '@shared';
import { zodResolver } from '@/lib/zod-resolver';
import { useState } from 'react';
import CategorySelect from '@/components/categories/CategorySelect';
import SuggestCategoryTooltip from '@/components/shared/SuggestCategoryTooltip';
import { useSession } from '@/lib/auth-client';
import { Checkbox } from '@/components/ui/checkbox';

interface EditModalProps {
   heading: string;
   initialTitle: string;
   initialDescription?: string;
   isPending: boolean;
   serverError?: string;
   hasDescription: boolean;
   onEdit: (
      values: EditFormInput,
      categoryId: string | null,
      isFeatured: boolean | null,
   ) => void;
   onClose: () => void;
   hasCategory?: boolean;
   initialCategoryId?: string | null;
   featuredAt?: string | null;
}

function EditModal({
   heading,
   initialTitle,
   initialDescription = '',
   isPending,
   serverError,
   onEdit,
   onClose,
   hasDescription,
   hasCategory,
   initialCategoryId,
   featuredAt,
}: EditModalProps) {
   const {
      register,
      handleSubmit,
      watch,
      formState: { errors },
   } = useForm<EditFormInput>({
      resolver: zodResolver(editFormSchema),
      mode: 'onChange',
      defaultValues: {
         title: initialTitle,
         description: initialDescription,
      },
   });

   const { data: session } = useSession();
   const user = session?.user;
   const isAdmin = user?.globalRole === 'admin';

   console.log(featuredAt);

   const [isFeatured, setIsFeatured] = useState(!!featuredAt);
   const [categoryId, setCategoryId] = useState(initialCategoryId ?? '');

   const titleLength = watch('title')?.length ?? 0;
   const descriptionLength = watch('description')?.length ?? 0;

   return (
      <Dialog
         open
         onOpenChange={(open) => {
            if (!open && !isPending) onClose();
         }}
      >
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold mb-3">
                  {heading}
               </DialogTitle>
            </DialogHeader>

            <form
               onSubmit={handleSubmit((v) =>
                  onEdit(v, categoryId || null, isFeatured),
               )}
               className={`space-y-4 ${isPending ? 'pointer-events-none opacity-65' : ''}`}
               noValidate
            >
               <div className="space-y-2">
                  <Label htmlFor="edit-title-field">Title</Label>
                  <Input
                     id="edit-title-field"
                     aria-invalid={!!errors.title}
                     {...register('title')}
                  />
                  <div className="flex justify-between text-sm">
                     <p className="text-error">{errors?.title?.message}</p>

                     {titleLength > 200 && (
                        <span
                           className={`${titleLength! <= 225 ? 'text-muted-foreground' : 'text-error'} tabular-nums`}
                        >
                           {titleLength}/225
                        </span>
                     )}
                  </div>
               </div>

               {hasDescription && (
                  <div className="space-y-2">
                     <Label htmlFor="edit-description-field">Description</Label>
                     <Textarea
                        id="edit-description-field"
                        {...register('description')}
                        className="max-h-56 scrollbar overflow-y-auto wrap-anywhere"
                     />
                     <div className="flex justify-between text-sm">
                        <p className="text-error">
                           {errors?.description?.message}
                        </p>

                        {descriptionLength > 900 && (
                           <span
                              className={`${descriptionLength! <= 1000 ? 'text-muted-foreground' : 'text-error'} tabular-nums`}
                           >
                              {descriptionLength}/1000
                           </span>
                        )}
                     </div>
                  </div>
               )}

               {hasCategory && (
                  <div className="space-y-2">
                     <div className="flex items-center gap-2">
                        <Label htmlFor="edit-category-field">Category</Label>
                        <SuggestCategoryTooltip />
                     </div>{' '}
                     <CategorySelect
                        id="edit-category-field"
                        value={categoryId}
                        onChange={setCategoryId}
                     />
                  </div>
               )}

               {isAdmin && (
                  <div className="py-2">
                     <div className="flex items-center gap-2">
                        <Checkbox
                           onCheckedChange={() => setIsFeatured(!isFeatured)}
                           className="border-border"
                           id="edit-feature-field"
                           checked={isFeatured}
                        />
                        <Label htmlFor="edit-feature-field">
                           Feature this collection on home page
                        </Label>
                     </div>
                  </div>
               )}

               {serverError && (
                  <p className="text-sm text-error">{serverError}</p>
               )}

               <DialogFooter>
                  <Button
                     type="button"
                     variant="outline"
                     onClick={onClose}
                     disabled={isPending}
                  >
                     Cancel
                  </Button>
                  <Button
                     type="submit"
                     disabled={
                        isPending ||
                        descriptionLength! > 1000 ||
                        titleLength > 250
                     }
                     className="dark:font-semibold"
                  >
                     {isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}

export default EditModal;
