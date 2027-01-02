import PageViewer from '@/components/documents/PageViewer';
import ResizeHandle from '@/components/documents/ResizeHandle';
import TranscriptionPlaceholder from '@/components/documents/TranscriptionPlaceholder';
import TranscriptionText from '@/components/documents/TranscriptionText';
import { useImageLayout } from '@/hooks/useImageLayout';
import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { isContributor } from '@shared';
import { Link, useParams } from 'react-router-dom';

function OverviewTab() {
   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();
   const { data: session } = useSession();
   const user = session?.user;

   const {
      grid,
      gridRef,
      gridStyle,
      imageCell,
      panelCell,
      showHandle,
      handleProps,
   } = useImageLayout();

   const { data: page } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const placeholderType =
      user && isContributor(user.globalRole) ? 'contributor' : 'not-signed-in';

   const { data: approvedTranscription } =
      trpc.transcriptions.getApprovedByPage.useQuery(
         { pageId: page?.id! },
         { enabled: !!page?.id },
      );

   const isMine = user?.id === approvedTranscription?.userId;

   return (
      <div ref={gridRef} style={gridStyle} className={grid}>
         <div className={imageCell}>
            <PageViewer page={page} key={page?.id} />
         </div>

         {showHandle && <ResizeHandle {...handleProps} />}

         <div className={panelCell}>
            {approvedTranscription ? (
               <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto rounded-md shadow-lg bg-background dark:bg-input/30 px-6 py-4">
                  <div
                     className={`flex ${isMine ? '' : 'phone:flex-col'} phone:items-start phone:gap-2 shrink-0 items-center justify-between gap-6 border-b pb-3`}
                  >
                     <h2 className="text-lg font-medium">Transcription</h2>

                     {isMine ? (
                        <p className="rounded-md bg-primary px-3 py-1 text-sm text-accent dark:font-medium">
                           Your transcription
                        </p>
                     ) : (
                        <div className="phone:text-muted-foreground">
                           <span>Transcribed by: </span>
                           {approvedTranscription.username ? (
                              <Link
                                 to={`/users/${approvedTranscription.username}`}
                                 className="font-semibold hover:underline text-primary underline-offset-4"
                              >
                                 {approvedTranscription.authorName}
                              </Link>
                           ) : (
                              <span className="text-muted-foreground">
                                 Deleted user
                              </span>
                           )}
                        </div>
                     )}
                  </div>

                  {approvedTranscription.isBlank ? (
                     <div className="flex flex-1 items-center justify-center">
                        <span className="text-lg text-muted-foreground">
                           This page is blank
                        </span>
                     </div>
                  ) : (
                     <TranscriptionText
                        className="text-[1rem] leading-7 font-serif"
                        content={approvedTranscription.content}
                     />
                  )}
               </div>
            ) : (
               <TranscriptionPlaceholder type={placeholderType} />
            )}
         </div>
      </div>
   );
}

export default OverviewTab;
