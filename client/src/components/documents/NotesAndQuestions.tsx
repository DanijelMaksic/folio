import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
   isContributor,
   NOTE_MAX_LENGTH,
   NoteFormInput,
   noteFormSchema,
} from '@shared';
import Note from '@/components/documents/Note';
import AppPagination from '@/components/shared/AppPagination';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { zodResolver } from '@/lib/zod-resolver';
import { ArrowUpDown, Check, ChevronDown, User2 } from 'lucide-react';
import SignInModal from '@/components/documents/SignInModal';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSearchParams } from 'react-router-dom';
import SectionHeading from '@/components/shared/SectionHeading';
import NoNotes from '@/components/shared/NoNotes';
import { NotesSkeleton } from '@/components/shared/Skeletons';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 10;

type NoteSort = 'newest' | 'oldest';

const SORTS: NoteSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<NoteSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

function NotesAndQuestions({ pageId }: { pageId: string }) {
   const { data: session } = useSession();
   const [page, setPage] = useState(1);
   const [expanded, setExpanded] = useState(false);
   const [modalOpen, setModalOpen] = useState(false);
   const [searchParams, setSearchParams] = useSearchParams();

   const utils = trpc.useUtils();

   const rawSort = searchParams.get('sort') as NoteSort | null;
   const sort: NoteSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const handleSetSort = (newSort: NoteSort) => {
      setPage(1);
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         return next;
      });
   };

   function closeForm() {
      reset({ content: '' });
      setExpanded(false);
   }

   const { data, isPending } = trpc.notes.listByPage.useQuery(
      {
         pageId,
         page,
         limit: PAGE_SIZE,
         sort,
      },
      { placeholderData: (prev) => prev },
   );

   const {
      register,
      handleSubmit,
      reset,
      setError,
      watch,
      formState: { errors },
   } = useForm<NoteFormInput>({
      resolver: zodResolver(noteFormSchema),
      defaultValues: { content: '' },
   });

   const content = watch('content') ?? '';
   const noteLength = content.length;

   const create = trpc.notes.create.useMutation({
      onSuccess: () => {
         closeForm();
         setPage(1);
         utils.notes.listByPage.invalidate({ pageId });
      },
      onError: (err) => setError('root', { message: err.message }),
   });
   const canPost = isContributor(session?.user.globalRole);

   const [animateIn] = useState(isPending);

   return (
      <div className="max-w-3xl mx-auto my-12">
         <h2 className="text-2xl font-semibold text-center">
            Notes & Questions
         </h2>

         {canPost ? (
            <div className="flex items-center justify-between gap-3">
               {session?.user?.image ? (
                  <img
                     referrerPolicy="no-referrer"
                     src={session.user.image}
                     alt={`${session.user?.name || session.user.username}'s avatar`}
                     className="group relative size-12 overflow-hidden rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none border-2 self-start mt-8 phone:hidden"
                  />
               ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-full border bg-background dark:bg-muted text-sm font-medium uppercase self-start mt-8 phone:hidden">
                     {session?.user.name[0]}
                  </div>
               )}

               <form
                  noValidate
                  onSubmit={handleSubmit(({ content }) =>
                     create.mutate({ pageId, content }),
                  )}
                  className={`my-8 rounded-md flex-1 bg-accent border dark:bg-muted/20 ${create.isPending ? 'pointer-events-none opacity-65' : ''}`}
               >
                  <Textarea
                     rows={expanded ? 3 : 1}
                     placeholder="Write a note or question..."
                     aria-invalid={!!errors.content}
                     onFocus={() => setExpanded(true)}
                     {...register('content')}
                     className="max-h-66 scrollbar overflow-y-auto px-4 py-2 wrap-anywhere bg-background border-none shadow-sm dark:bg-input/30"
                  />

                  {expanded && (
                     <div className="flex justify-between gap-2 my-3 mx-4 ">
                        <div className="flex justify-between text-sm self-start gap-3">
                           <span
                              className={`${noteLength <= NOTE_MAX_LENGTH ? 'text-muted-foreground' : 'text-error'} tabular-nums`}
                           >
                              {noteLength}/{NOTE_MAX_LENGTH}
                           </span>

                           <span className="text-error">
                              {errors.content?.message ?? errors.root?.message}
                           </span>
                        </div>

                        <div className="flex justify-end gap-2">
                           <Button
                              type="button"
                              variant="outline"
                              disabled={create.isPending}
                              onClick={closeForm}
                           >
                              Close
                           </Button>
                           <Button
                              type="submit"
                              className="dark:font-semibold"
                              disabled={
                                 create.isPending ||
                                 noteLength > NOTE_MAX_LENGTH
                              }
                           >
                              {create.isPending ? 'Posting...' : 'Post'}
                           </Button>{' '}
                        </div>
                     </div>
                  )}
               </form>
            </div>
         ) : (
            <div className="flex items-center justify-between gap-3">
               <div className="flex size-12 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-medium uppercase self-start mt-8">
                  <User2 className="text-stone-500" />
               </div>

               <div className="my-8 border dark:border-none rounded-md flex-1">
                  <Textarea
                     placeholder="Write a note or question..."
                     onClick={() => setModalOpen(true)}
                  />
               </div>
            </div>
         )}

         <div className="flex items-center justify-between gap-3 border-b pb-3">
            <SectionHeading title="All notes" count={data?.totalCount} />

            {data?.notes && (
               <div className="flex items-center gap-2.5">
                  <span className="pl-3">
                     <ArrowUpDown className="text-stone-500" size={20} />
                  </span>

                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <Button
                              variant="outline"
                              className="justify-between min-w-26"
                           >
                              {SORT_LABELS[sort]}
                              <ChevronDown className="size-4 text-muted-foreground" />
                           </Button>
                        }
                     />
                     <DropdownMenuContent align="end">
                        {SORTS.map((s) => (
                           <DropdownMenuItem
                              key={s}
                              onClick={() => handleSetSort(s)}
                           >
                              {SORT_LABELS[s]}
                              {s === sort && (
                                 <Check className="ml-auto size-4" />
                              )}
                           </DropdownMenuItem>
                        ))}
                     </DropdownMenuContent>
                  </DropdownMenu>
               </div>
            )}
         </div>

         <div
            className={cn(
               'flex flex-col gap-5 my-8 w-full',
               animateIn && !isPending && 'page-enter',
            )}
         >
            {isPending ? (
               <NotesSkeleton />
            ) : data?.notes.length ? (
               data.notes.map((n) => <Note key={n.id} note={n} />)
            ) : (
               <div className="text-center text-muted-foreground">
                  <NoNotes type="doc-page" />
               </div>
            )}
         </div>

         <AppPagination
            currentPage={page}
            totalPages={data?.totalPages ?? 1}
            onPageChange={setPage}
         />

         {modalOpen && (
            <SignInModal
               onClose={() => setModalOpen(false)}
               label="comment"
               description="Sign in to add notes and ask questions about this page."
            />
         )}
      </div>
   );
}

export default NotesAndQuestions;
