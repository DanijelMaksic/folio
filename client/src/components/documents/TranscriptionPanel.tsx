import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { Transcription } from '@shared';
import { useEffect, useState, useLayoutEffect, useRef } from 'react';
import TranscriptionToolbar from '@/components/documents/TranscriptionToolbar';
import TranscriptionText from '@/components/documents/TranscriptionText';
import { useParams } from 'react-router-dom';
import GuestTranscriptionPanel from '@/components/documents/GuestTranscriptionPanel';
import { useViewerStore } from '@/store/useViewerStore';
import SubmitModal from '@/components/documents/SubmitModal';
import TranscriptionPanelActions from '@/components/documents/TranscriptionPanelActions';
import TranscriptionPanelStatus from '@/components/documents/TranscriptionPanelStatus';
import TranscriptionRejectionReasonModal from '@/components/documents/TranscriptionRejectionReasonModal';
import { useSession } from '@/lib/auth-client';
import { DRAFT_PREFIX, useLocalDraft } from '@/hooks/useLocalDraft';
import { Button } from '@/components/ui/button';

function TranscriptionPanel({
   canTranscribe,
   transcription,
   pageId,
}: {
   canTranscribe: boolean;
   transcription?: Transcription;
   pageId?: string;
}) {
   const [transcriptionContent, setTranscriptionContent] = useState('');
   const [isBlank, setIsBlank] = useState(false);
   const [preview, setPreview] = useState(false);
   const [isSubmitOpen, setIsSubmitOpen] = useState(false);
   const [isReasonOpen, setIsReasonOpen] = useState(false);

   const { data: session } = useSession();
   const draftKey =
      session?.user.id && pageId
         ? `${DRAFT_PREFIX}${session.user.id}:${pageId}`
         : null;
   const {
      draft,
      save: saveDraft,
      clear: clearDraft,
   } = useLocalDraft(draftKey);
   const [draftHandled, setDraftHandled] = useState(false);

   const { focusMode, imagePosition } = useViewerStore();

   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();

   const { data: page } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const textareaRef = useRef<HTMLTextAreaElement>(null);
   const pendingSelection = useRef<[number, number] | null>(null);

   const isSubmitted = transcription?.status === 'submitted';

   const utils = trpc.useUtils();

   const createMutation = trpc.transcriptions.create.useMutation({
      onSuccess: () => utils.transcriptions.getByPage.invalidate(),
   });

   const updateMutation = trpc.transcriptions.update.useMutation({
      onSuccess: () => utils.transcriptions.getByPage.invalidate(),
   });

   const submitMutation = trpc.transcriptions.submit.useMutation({
      onSuccess: () => utils.transcriptions.getByPage.invalidate(),
   });

   const { data: approvedTranscription } =
      trpc.transcriptions.getApprovedByPage.useQuery(
         { pageId: page?.id! },
         { enabled: !!page?.id },
      );

   // Sync textarea when transcription loads
   useEffect(() => {
      if (transcription) {
         setTranscriptionContent(transcription.content);
         setIsBlank(transcription.isBlank);
      } else {
         setTranscriptionContent('');
         setIsBlank(false);
         setPreview(false);
      }
   }, [
      transcription?.id,
      transcription?.content ?? '',
      transcription?.isBlank,
   ]);

   useEffect(() => {
      if (!transcription && approvedTranscription && !transcriptionContent) {
         setTranscriptionContent(approvedTranscription.content);
         setIsBlank(approvedTranscription.isBlank);
      }
   }, [approvedTranscription?.id, transcription?.id]);

   async function ensureRow() {
      if (transcription) return transcription;
      return createMutation.mutateAsync({
         pageId: pageId!,
         content: transcriptionContent,
         isBlank,
      });
   }

   async function handleSave() {
      const row = await ensureRow();
      const content = isBlank ? '' : transcriptionContent;
      if (transcription || row.content !== content || row.isBlank !== isBlank) {
         updateMutation.mutate({
            transcriptionId: row.id,
            content: transcriptionContent,
            isBlank,
         });
      }
   }

   async function handleSubmit() {
      const row = await ensureRow();
      submitMutation.mutate({
         transcriptionId: row.id,
         content: transcriptionContent,
         isBlank,
      });
      setIsSubmitOpen(false);
   }

   function wrapSelection(open: string, close: string) {
      const el = textareaRef.current;
      if (!el) return;
      const { selectionStart: s, selectionEnd: e, value } = el;
      const selected = value.slice(s, e);

      setTranscriptionContent(
         value.slice(0, s) + open + selected + close + value.slice(e),
      );
      // selected text stays selected; with no selection the cursor lands between the tags
      pendingSelection.current = [
         s + open.length,
         s + open.length + selected.length,
      ];
   }

   function insertIllegible() {
      const el = textareaRef.current;
      if (!el) return;
      const { selectionStart: s, selectionEnd: e, value } = el;
      const marker = '[illegible]';

      setTranscriptionContent(value.slice(0, s) + marker + value.slice(e));
      const pos = s + marker.length;
      pendingSelection.current = [pos, pos];
   }

   function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (isSubmitted || isBlank) return;

      const key = e.key.toLowerCase();

      if (e.shiftKey && key === 'x') {
         e.preventDefault();
         wrapSelection('<del>', '</del>');
         return;
      }

      if (key === 's') {
         e.preventDefault();
         if (hasContent && !updateMutation.isPending) handleSave();
      } else if (key === 'i') {
         e.preventDefault();
         wrapSelection('<i>', '</i>');
      } else if (key === 'u') {
         e.preventDefault();
         wrapSelection('<u>', '</u>');
      } else if (key === 'enter') {
         e.preventDefault();
         setIsSubmitOpen(true);
      } else if (key === 'p') {
         e.preventDefault();
         setPreview(true);
      }
   }

   useLayoutEffect(() => {
      const sel = pendingSelection.current;
      const el = textareaRef.current;
      if (!sel || !el) return;
      pendingSelection.current = null;
      el.focus();
      el.setSelectionRange(sel[0], sel[1]);
   }, [transcriptionContent]);

   const hasContent = isBlank || !!transcriptionContent.trim();

   const isHorizontal = imagePosition === 'left' || imagePosition === 'right';

   const savedContent = transcription
      ? transcription.content
      : (approvedTranscription?.content ?? '');
   const savedBlank = transcription
      ? transcription.isBlank
      : (approvedTranscription?.isBlank ?? false);

   const differsFromServer =
      isBlank !== savedBlank ||
      (!isBlank && transcriptionContent !== savedContent);

   const serverTime = transcription?.updatedAt
      ? new Date(transcription.updatedAt).getTime()
      : 0; // CONFIRM field name

   const showRestore =
      !!draft &&
      !draftHandled &&
      draft.savedAt > serverTime &&
      (draft.isBlank !== savedBlank ||
         (!draft.isBlank && draft.content !== savedContent));

   useEffect(() => {
      if (!canTranscribe || showRestore) return;
      const timer = setTimeout(() => {
         if (differsFromServer) {
            saveDraft({ content: transcriptionContent, isBlank });
         } else {
            clearDraft();
         }
      }, 1000);
      return () => clearTimeout(timer);
   }, [
      canTranscribe,
      showRestore,
      differsFromServer,
      transcriptionContent,
      isBlank,
   ]);

   function restoreDraft() {
      if (!draft) return;
      setTranscriptionContent(draft.content);
      setIsBlank(draft.isBlank);
      setDraftHandled(true);
   }

   function discardDraft() {
      clearDraft();
      setDraftHandled(true);
   }

   if (!canTranscribe)
      return (
         <GuestTranscriptionPanel
            onIllegible={insertIllegible}
            wrapSelection={(tag) => wrapSelection(`<${tag}>`, `</${tag}>`)}
            approvedTranscriptionContent={approvedTranscription?.content!}
            transcriptionContent={transcriptionContent}
            isHorizontal={isHorizontal}
         />
      );

   const status = transcription?.status ?? 'draft';

   return (
      <div
         className={`@container bg-background dark:bg-muted rounded-md px-4 py-3 flex-1 h-full flex flex-col gap-3 shadow-lg ${
            focusMode ? 'min-h-0' : ''
         }`}
      >
         <div className="grid grid-cols-[auto_auto] justify-between gap-6 @max-lg:grid-cols-1 @max-lg:gap-3 tablet-sm:grid-cols-1 tablet-sm:gap-3 items-center">
            {' '}
            <div className="flex tablet-sm:flex-col tablet-sm:items-baseline tablet-sm:gap-3 items-center gap-6">
               <div className="text-lg font-medium pt-1 flex items-center gap-3 tablet-sm:self-stretch">
                  {' '}
                  <span>Transcription</span>
                  {preview && (
                     <>
                        <span className="text-muted-foreground">|</span>
                        <span className="text-muted-foreground">
                           Preview mode
                        </span>
                     </>
                  )}
                  <div className="hidden tablet-sm:block ml-auto">
                     {!preview && !isHorizontal && (
                        <TranscriptionPanelStatus
                           status={transcription?.status ?? status}
                           onReasonOpen={() => setIsReasonOpen(true)}
                           rejectionReason={transcription?.rejectionReason!}
                        />
                     )}
                  </div>
               </div>

               <div className="phone:hidden">
                  {!preview && (
                     <TranscriptionToolbar
                        disabled={isSubmitted || isBlank}
                        onWrap={(tag) => wrapSelection(`<${tag}>`, `</${tag}>`)}
                        onIllegible={insertIllegible}
                     />
                  )}
               </div>

               <div className="tablet-sm:hidden ml-auto">
                  {!preview && !isHorizontal && (
                     <TranscriptionPanelStatus
                        status={transcription?.status ?? status}
                        onReasonOpen={() => setIsReasonOpen(true)}
                        rejectionReason={transcription?.rejectionReason!}
                     />
                  )}
               </div>
            </div>
            {!isHorizontal && (
               <TranscriptionPanelActions
                  isSubmitted={isSubmitted}
                  preview={preview}
                  isBlank={isBlank}
                  setIsBlank={setIsBlank}
                  setPreview={setPreview}
                  isSaving={
                     updateMutation.isPending || createMutation.isPending
                  }
                  transcriptionContent={transcriptionContent}
                  handleSave={handleSave}
                  hasContent={hasContent}
                  setIsSubmitOpen={setIsSubmitOpen}
                  isSubmitting={submitMutation.isPending}
               />
            )}
            {!preview && isHorizontal && (
               <TranscriptionPanelStatus
                  status={transcription?.status ?? status}
                  onReasonOpen={() => setIsReasonOpen(true)}
                  rejectionReason={transcription?.rejectionReason!}
               />
            )}
            <div className="hidden phone:block">
               {!preview && (
                  <TranscriptionToolbar
                     disabled={isSubmitted || isBlank}
                     onWrap={(tag) => wrapSelection(`<${tag}>`, `</${tag}>`)}
                     onIllegible={insertIllegible}
                  />
               )}
            </div>
         </div>

         {showRestore && !isSubmitted && (
            <div
               role="status"
               className="flex shrink-0 items-center justify-between gap-3 rounded-md border bg-muted px-4 py-2 text-sm"
            >
               <span>You have unsaved changes from an earlier session.</span>
               <div className="flex gap-2">
                  <Button variant="outline" onClick={discardDraft}>
                     Discard
                  </Button>
                  <Button onClick={restoreDraft}>Restore</Button>
               </div>
            </div>
         )}

         {preview ? (
            <div className="relative flex-1 min-h-90 border border-stone-200 dark:border-none rounded-md bg-background/50!">
               <div className="absolute inset-0 overflow-y-auto px-6 py-3">
                  <TranscriptionText
                     className="text-[1rem] leading-7 font-serif"
                     content={transcriptionContent}
                  />
               </div>
            </div>
         ) : (
            <Textarea
               className={`font-serif leading-7 text-[1rem]! disabled:opacity-60 bg-background/50! disabled:caret-transparent flex-1 px-6 py-3 field-sizing-fixed! dark:border-none scrollbar ${
                  focusMode
                     ? 'min-h-0 resize-none overflow-y-auto'
                     : 'min-h-90 resize-y'
               }`}
               value={transcriptionContent}
               onKeyDown={handleKeyDown}
               ref={textareaRef}
               readOnly={isBlank}
               data-testid="transcription-content"
               onChange={(e) => setTranscriptionContent(e.target.value)}
               disabled={isSubmitted || isBlank}
               placeholder={
                  isBlank
                     ? 'This page is marked as blank. Uncheck "Mark as blank" to write a transcription.'
                     : 'Type your transcription here...'
               }
            />
         )}

         {isHorizontal && (
            <TranscriptionPanelActions
               isSubmitted={isSubmitted}
               preview={preview}
               isBlank={isBlank}
               setIsBlank={setIsBlank}
               isSaving={updateMutation.isPending || createMutation.isPending}
               setPreview={setPreview}
               transcriptionContent={transcriptionContent}
               handleSave={handleSave}
               hasContent={hasContent}
               setIsSubmitOpen={setIsSubmitOpen}
               isSubmitting={submitMutation.isPending}
            />
         )}

         {isSubmitOpen && (
            <SubmitModal
               onSubmit={handleSubmit}
               onClose={() => setIsSubmitOpen(false)}
               isPending={submitMutation.isPending}
               hasContent={hasContent}
            />
         )}

         {isReasonOpen && (
            <TranscriptionRejectionReasonModal
               onClose={() => setIsReasonOpen(false)}
               rejectionReason={transcription?.rejectionReason!}
            />
         )}
      </div>
   );
}

export default TranscriptionPanel;
