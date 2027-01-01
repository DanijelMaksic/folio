import PageViewer from '@/components/documents/PageViewer';
import ReviewPanel from '@/components/documents/ReviewPanel';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { isEditor } from '@shared';
import { useParams, useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
   Breadcrumb,
   BreadcrumbItem,
   BreadcrumbLink,
   BreadcrumbList,
   BreadcrumbPage,
   BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { truncate } from '@/pages/PageDetails';
import { ReviewPageSkeleton } from '@/components/shared/Skeletons';
import { useState } from 'react';

function ReviewPage() {
   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();
   const [searchParams] = useSearchParams();
   const userId = searchParams.get('userId');
   const { data: session } = useSession();
   const currentUser = session?.user;

   const { data: page, isLoading } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const { data: document } = trpc.documents.getById.useQuery({
      id: documentId!,
   });

   const { data: collection } = trpc.collections.getById.useQuery(
      { id: document?.collectionId! },
      { enabled: !!document?.collectionId },
   );

   const { data: submittedTranscription, isLoading: isSubmissionLoading } =
      trpc.transcriptions.getSubmittedByPageAndUser.useQuery(
         {
            pageId: page?.id!,
            userId: userId!,
         },
         {
            enabled:
               !!page?.id && !!userId && isEditor(currentUser?.globalRole),
         },
      );

   const [animateIn] = useState(isLoading);

   if (isLoading || isSubmissionLoading) return <ReviewPageSkeleton />;

   return (
      <div
         className={`max-w-full mx-auto py-6 px-20 tablet:px-4 space-y-3 mb-12.5 ${animateIn ? 'page-enter' : ''}`}
      >
         <Breadcrumb>
            <BreadcrumbList>
               {collection && (
                  <>
                     <BreadcrumbItem>
                        <BreadcrumbLink
                           render={
                              <Link
                                 to={`/collections/${document?.collectionId}`}
                              >
                                 {truncate(collection.title)}
                              </Link>
                           }
                        />
                     </BreadcrumbItem>
                     <BreadcrumbSeparator />
                  </>
               )}
               <BreadcrumbItem>
                  <BreadcrumbLink
                     render={
                        <Link to={`/documents/${document?.id}`}>
                           {truncate(document?.title)}
                        </Link>
                     }
                  />
               </BreadcrumbItem>
               <BreadcrumbSeparator />
               <BreadcrumbItem>
                  <BreadcrumbPage>{truncate(page?.title)}</BreadcrumbPage>
               </BreadcrumbItem>
            </BreadcrumbList>
         </Breadcrumb>

         <div className="flex phone:flex-col phone:items-start items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold">{page?.title}</h1>

            <p className="text-sm text-muted-foreground">
               Submitted by:{' '}
               {submittedTranscription ? (
                  <Link
                     className="font-medium hover:underline underline-offset-4 text-primary"
                     to={`/users/${submittedTranscription.user?.username}`}
                  >
                     {submittedTranscription.user?.name}
                  </Link>
               ) : (
                  <span>Deleted user</span>
               )}
            </p>
         </div>

         <div className="grid grid-cols-2 tablet-sm:hidden gap-4 items-start">
            <div className="sticky top-24">
               <PageViewer page={page} />
            </div>

            {isEditor(session?.user?.globalRole) && page ? (
               documentId &&
               submittedTranscription && (
                  <ReviewPanel
                     submittedTranscription={submittedTranscription}
                  />
               )
            ) : (
               <span></span>
            )}
         </div>

         <div className="tablet-sm:grid grid-cols-1 hidden gap-4 items-start">
            {isEditor(session?.user?.globalRole) && page ? (
               documentId &&
               submittedTranscription && (
                  <ReviewPanel
                     submittedTranscription={submittedTranscription}
                  />
               )
            ) : (
               <span></span>
            )}

            <div className="sticky top-24">
               <PageViewer page={page} />
            </div>
         </div>
      </div>
   );
}

export default ReviewPage;
