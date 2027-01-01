import { useState } from 'react';
import { Bell, Check, X } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import SuggestCategoryModal from '@/components/categories/SuggestCategoryModal';

export function SuggestionNotifications() {
   const utils = trpc.useUtils();
   const { data: items = [] } = trpc.categories.myNotifications.useQuery();

   const dismiss = trpc.categories.dismissNotification.useMutation({
      onSuccess: () => utils.categories.myNotifications.invalidate(),
   });

   if (items.length === 0)
      return (
         <section
            aria-labelledby="suggestion-notifications"
            className="flex flex-col rounded-lg bg-background border dark:border-none dark:bg-muted p-4 space-y-3 h-full"
         >
            <h2 id="suggestion-notifications" className="text-xl font-medium">
               Suggestion notifications
            </h2>
            <div className="flex flex-1 flex-col items-center justify-center text-stone-500 p-10 text-center">
               <Bell
                  size={90}
                  strokeWidth={1.2}
                  className="mb-1 text-stone-400 dark:text-stone-700"
               />
               <p className="font-medium">No new notifications</p>
            </div>{' '}
         </section>
      );

   return (
      <section
         aria-labelledby="suggestion-notifications"
         className="flex flex-col rounded-lg bg-background border dark:border-none dark:bg-muted p-4 space-y-3"
      >
         <h2 id="suggestion-notifications" className="text-xl font-medium">
            Suggestion notifications
         </h2>

         <ul className="space-y-2">
            {items.map((n) => {
               const approved = n.status === 'approved';
               const finalName = n.categoryName ?? n.name;
               const renamed = approved && finalName !== n.name;

               return (
                  <li
                     key={n.id}
                     className="flex items-center gap-3 rounded-lg border dark:border-none bg-accent dark:bg-input/50 p-4 phone:flex-wrap"
                  >
                     {approved ? (
                        <Check className="mt-0.5 size-5 shrink-0 text-primary" />
                     ) : (
                        <X className="mt-0.5 size-5 shrink-0 text-error self-start mt-3" />
                     )}

                     <div className="min-w-0 flex-1 text-sm">
                        <p className="font-medium text-[1rem]">
                           {approved
                              ? 'Your category suggestion was approved'
                              : 'Your category suggestion was rejected'}
                        </p>
                        <p className="text-muted-foreground wrap-anywhere">
                           {approved
                              ? renamed
                                 ? `Category "${n.name}" was added as "${finalName}". You can now use it by editing your documents and collections.`
                                 : `Category "${finalName}" is now available. You can use it by editing your documents and collections.`
                              : `Category "${n.name}" was not added.`}
                        </p>{' '}
                        {!approved && n.rejectionReason && (
                           <p className="text-muted-foreground wrap-anywhere rounded-md bg-input/70 px-3 py-1 my-3 w-fit">
                              Reason: {n.rejectionReason}
                           </p>
                        )}
                     </div>

                     <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={dismiss.isPending}
                        className="phone:basis-full"
                        onClick={() => dismiss.mutate({ id: n.id })}
                     >
                        Dismiss
                     </Button>
                  </li>
               );
            })}
         </ul>
      </section>
   );
}

export function SuggestCategoryCard() {
   const [open, setOpen] = useState(false);

   return (
      <>
         <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex w-full flex-col gap-1 text-left rounded-lg border p-4 transition-colors hover:bg-muted dark:hover:bg-background dark:border-muted dark:bg-muted bg-background hover:border-primary dark:hover:border-primary"
         >
            <h3 className="text-xl font-medium">Suggest a category</h3>
            <p className="text-sm text-muted-foreground">
               Can't find a category that fits? Suggest a new one for editors to
               review.
            </p>
         </button>

         <SuggestCategoryModal open={open} onClose={() => setOpen(false)} />
      </>
   );
}
