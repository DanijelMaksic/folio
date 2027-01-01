import { useState } from 'react';
import { Link } from 'react-router-dom';
import EditModal from '@/components/shared/EditModal';
import { Button } from '@/components/ui/button';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { Document, isEditor } from '@shared';
import { Feather } from 'lucide-react';

const linkStyle = 'text-primary underline-offset-4 hover:underline';

function AboutTab({ document }: { document: Document }) {
   const { description } = document;
   const { data: session } = useSession();
   const isOwner = session?.user.id === document.uploadedBy;
   const canEdit = isOwner || isEditor(session?.user.globalRole);

   const [isEditOpen, setIsEditOpen] = useState(false);
   const [serverError, setServerError] = useState('');

   const utils = trpc.useUtils();

   const editDocument = trpc.documents.update.useMutation({
      onSuccess: () => {
         utils.documents.getById.invalidate({ id: document.id });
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

   const { data: collection } = trpc.collections.getById.useQuery(
      { id: document.collectionId! },
      { enabled: !!document.collectionId },
   );

   const uploaderName = document.uploaderName ?? 'Deleted user';
   const uploadDate = new Date(document.createdAt).toLocaleDateString(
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
               <div
                  className={`flex flex-col items-center space-y-1 ${canEdit ? '' : 'mb-6'}`}
               >
                  <Feather
                     size={120}
                     strokeWidth={0.9}
                     className={`text-stone-400 dark:text-stone-600 ${canEdit ? '' : 'mt-2'}`}
                  />
                  <p className="font-medium text-sm text-stone-500">
                     No description provided
                  </p>

                  {canEdit && (
                     <>
                        <p className="text-sm text-stone-500">
                           Explain what this document is about, when it’s from
                           and why it matters.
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
               {document.categoryName && (
                  <p>
                     Category:{' '}
                     <Link
                        to={`/documents?cat=${document.categorySlug}`}
                        className={linkStyle}
                     >
                        {document.categoryName}
                     </Link>
                  </p>
               )}

               <p>
                  Uploaded by{' '}
                  {document.uploaderUsername ? (
                     <Link
                        to={`/users/${document.uploaderUsername}`}
                        className={linkStyle}
                     >
                        {uploaderName}
                     </Link>
                  ) : (
                     uploaderName
                  )}{' '}
                  on {uploadDate}
               </p>

               {document.collectionId && (
                  <p>
                     Part of{' '}
                     <Link
                        to={`/collections/${document.collectionId}`}
                        className={linkStyle}
                     >
                        {collection?.title ?? 'a collection'}
                     </Link>
                  </p>
               )}
            </div>
         </div>

         {isEditOpen && (
            <EditModal
               heading="Edit document"
               serverError={serverError}
               initialTitle={document.title}
               initialDescription={document.description ?? ''}
               hasDescription={true}
               isPending={editDocument.isPending}
               onEdit={(values) =>
                  editDocument.mutate({ id: document.id, ...values })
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
