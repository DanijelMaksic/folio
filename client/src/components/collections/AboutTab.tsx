import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';
import EditModal from '@/components/shared/EditModal';
import { Button } from '@/components/ui/button';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { Collection, isEditor } from '@shared';

const linkStyle = 'text-primary underline-offset-4 hover:underline';

function AboutTab({ collection }: { collection: Collection }) {
   const { description } = collection;
   const { data: session } = useSession();
   const isOwner = session?.user.id === collection.createdBy;
   const canEdit = isOwner || isEditor(session?.user.globalRole);

   const [isEditOpen, setIsEditOpen] = useState(false);
   const [serverError, setServerError] = useState('');

   const utils = trpc.useUtils();

   const editCollection = trpc.collections.update.useMutation({
      onSuccess: () => {
         utils.collections.getById.invalidate({ id: collection.id });
         utils.collections.list.invalidate();
         setIsEditOpen(false);
         setServerError('');
      },
      onError: (err) => {
         const issues = err.data?.zodError;
         const firstIssue =
            issues?.find((i) => i.path[0] === 'title') ??
            issues?.find((i) => i.path[0] === 'description') ??
            issues?.[0];
         setServerError(firstIssue?.message ?? err.message);
      },
   });

   const creatorName = collection.creatorName ?? 'Deleted user';
   const createdDate = new Date(collection.createdAt).toLocaleDateString(
      undefined,
      { year: 'numeric', month: 'long', day: 'numeric' },
   );

   return (
      <div className="grid grid-cols-2 tablet-sm:grid-cols-1">
         <div className="flex flex-col gap-4">
            {description ? (
               <p className="whitespace-pre-wrap wrap-break-word font-serif text-[1rem] leading-relaxed text-stone-800/90 dark:text-stone-300">
                  {description}
               </p>
            ) : (
               <div className="flex flex-col items-center space-y-1">
                  <Feather
                     size={120}
                     strokeWidth={1}
                     className={`text-stone-400 dark:text-stone-600 ${canEdit ? '' : 'mt-2'}`}
                  />
                  <p className="font-medium text-sm text-stone-500 mb-6">
                     No description provided
                  </p>
                  {canEdit && (
                     <>
                        <p className="text-sm text-stone-500">
                           Explain what this collection is about and why it
                           matters.
                        </p>
                        <Button
                           type="button"
                           variant="outline"
                           size="sm"
                           className="mt-3"
                           onClick={() => setIsEditOpen(true)}
                        >
                           Write description
                        </Button>
                     </>
                  )}
               </div>
            )}

            <div className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
               {collection.categoryName && (
                  <p>
                     Category:{' '}
                     <Link
                        to={`/collections?cat=${collection.categorySlug}`}
                        className={linkStyle}
                     >
                        {collection.categoryName}
                     </Link>
                  </p>
               )}

               <p>
                  Created by{' '}
                  {collection.creatorUsername ? (
                     <Link
                        to={`/users/${collection.creatorUsername}`}
                        className={linkStyle}
                     >
                        {creatorName}
                     </Link>
                  ) : (
                     creatorName
                  )}{' '}
                  on {createdDate}
               </p>
            </div>
         </div>

         {isEditOpen && (
            <EditModal
               heading="Edit collection"
               serverError={serverError}
               initialTitle={collection.title}
               initialDescription={collection.description ?? ''}
               hasDescription={true}
               isPending={editCollection.isPending}
               onEdit={(values) =>
                  editCollection.mutate({ id: collection.id, ...values })
               }
               onClose={() => {
                  setIsEditOpen(false);
                  setServerError('');
               }}
            />
         )}
      </div>
   );
}

export default AboutTab;
