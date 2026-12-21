import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
   isContributor,
   isEditor,
   NOTE_MAX_LENGTH,
   NoteFormInput,
   noteFormSchema,
} from '@shared';
import ActionsMenu from '@/components/shared/ActionsMenu';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { zodResolver } from '@/lib/zod-resolver';
import { Link } from 'react-router-dom';
import { formatDate, timeAgo } from '@/lib/helpers';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import DeleteModal from '@/components/shared/DeleteModal';

interface Props {
   id: string;
   createdAt: string;
   updatedAt: string;
   documentId: string;
   userId: string | null;
   pageNumber: number;
   pageId: string;
   content: string;
   documentTitle: string;
   pageTitle: string;
}

function UserNote({ note }: { note: Props }) {
   const { data: session } = useSession();
   const [isEditing, setIsEditing] = useState(false);
   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
   const [deleteError, setDeleteError] = useState('');

   const utils = trpc.useUtils();

   const {
      register,
      handleSubmit,
      setError,
      reset,
      watch,
      formState: { errors, isDirty },
   } = useForm<NoteFormInput>({
      resolver: zodResolver(noteFormSchema),
      mode: 'onChange',
      defaultValues: { content: note.content },
   });
   const length = watch('content')?.length ?? 0;

   const invalidate = () =>
      utils.notes.listByUser.invalidate({ userId: note.userId! });

   const remove = trpc.notes.delete.useMutation({ onSuccess: invalidate });

   const update = trpc.notes.update.useMutation({
      onSuccess: () => {
         invalidate();
         setIsEditing(false);
      },
      onError: (err) => setError('root', { message: err.message }),
   });

   const role = session?.user.globalRole;
   const isAuthor = !!note.userId && note.userId === session?.user.id;
   const canEdit = isAuthor && isContributor(role);
   const canDelete = isAuthor || isEditor(role);
   const edited =
      !!note.updatedAt &&
      new Date(note.updatedAt).getTime() > new Date(note.createdAt).getTime();

   function cancelEdit() {
      reset({ content: note.content });
      setIsEditing(false);
   }

   function handleDelete() {
      remove.mutate({ id: note.id });
   }

   return (
      <div
         className={`border dark:border-input/0 rounded-md bg-background dark:bg-input/30 flex-1 pt-3 pb-6 px-6 ${isEditing ? 'pt-5' : 'pt-3'}`}
      >
         <div
            className={`flex items-center gap-1.5 text-sm ${isEditing ? 'mb-2' : ''}`}
         >
            <Link
               to={`/documents/${note.documentId}/pages/${note.pageNumber}`}
               className="hover:underline text-primary underline-offset-4"
            >
               {note.documentTitle}
            </Link>
            <span>•</span>
            <Link
               to={`/documents/${note.documentId}/pages/${note.pageNumber}`}
               className="hover:underline text-primary underline-offset-4"
            >
               {note.pageTitle}
            </Link>
            <span>•</span>

            <Tooltip>
               <TooltipTrigger
                  render={
                     <span className="text-muted-foreground">
                        {timeAgo(note.createdAt)}
                        {edited && ' (edited)'}
                     </span>
                  }
               />
               <TooltipContent>
                  <span>{formatDate(note.createdAt)}</span>
               </TooltipContent>
            </Tooltip>

            {!isEditing && (
               <div className="ml-auto">
                  <ActionsMenu
                     show={canEdit || canDelete}
                     type="note"
                     onEdit={canEdit ? () => setIsEditing(true) : undefined}
                     onDelete={() => setIsDeleteOpen(true)}
                  />
               </div>
            )}
         </div>

         {isEditing ? (
            <form
               noValidate
               onSubmit={handleSubmit(({ content }) =>
                  update.mutate({ id: note.id, content }),
               )}
               className={`space-y-4 ${update.isPending ? 'pointer-events-none opacity-65' : ''}`}
            >
               <Textarea
                  rows={3}
                  aria-invalid={!!errors.content}
                  {...register('content')}
                  className="max-h-66 overflow-y-auto bg-white wrap-anywhere"
               />
               <div className="flex items-center justify-between gap-3">
                  <div className="flex justify-between text-sm self-start gap-3">
                     <span
                        className={`${length <= NOTE_MAX_LENGTH ? 'text-muted-foreground' : 'text-destructive'} tabular-nums`}
                     >
                        {length}/{NOTE_MAX_LENGTH}
                     </span>

                     <span className="text-destructive">
                        {errors.content?.message ?? errors.root?.message}
                     </span>
                  </div>
                  <div className="flex gap-2">
                     <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={update.isPending}
                        onClick={cancelEdit}
                     >
                        Cancel
                     </Button>

                     <Button
                        type="submit"
                        size="sm"
                        className="dark:font-semibold"
                        disabled={!isDirty || update.isPending || length > 1000}
                     >
                        {update.isPending ? 'Saving...' : 'Save'}
                     </Button>
                  </div>
               </div>
            </form>
         ) : (
            <p className="whitespace-pre-wrap wrap-break-words">
               {note.content}
            </p>
         )}

         {isDeleteOpen && (
            <DeleteModal
               heading="Delete Note"
               description="Are you sure you want to delete this note? This action cannot be undone."
               error={deleteError}
               isPending={remove.isPending}
               onDelete={handleDelete}
               onClose={() => {
                  setIsDeleteOpen(false);
                  setDeleteError('');
               }}
            />
         )}
      </div>
   );
}

export default UserNote;
