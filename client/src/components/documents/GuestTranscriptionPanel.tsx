import SignInModal from '@/components/documents/SignInModal';
import TranscriptionToolbar from '@/components/documents/TranscriptionToolbar';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useViewerStore } from '@/store/useViewerStore';
import { Tag } from '@shared';
import { useState } from 'react';

function GuestTranscriptionPanel({
   onIllegible,
   wrapSelection,
   transcriptionContent,
   approvedTranscriptionContent,
   isHorizontal,
}: {
   onIllegible: () => void;
   wrapSelection: (tag: Tag) => void;
   transcriptionContent: string;
   approvedTranscriptionContent: string;
   isHorizontal: boolean;
}) {
   const [modalOpen, setModalOpen] = useState(false);

   const { focusMode } = useViewerStore();

   return (
      <div
         className={`bg-background dark:bg-muted rounded-md px-4 py-3 flex-1 h-full flex flex-col gap-3 shadow-lg ${
            focusMode ? 'min-h-0 overflow-hidden' : ''
         }`}
      >
         <div className="flex items-center justify-between gap-6 shrink-0">
            <div className="flex items-center gap-6">
               <h2 className="text-lg font-medium pt-1">Transcription</h2>

               <TranscriptionToolbar
                  disabled={true}
                  onWrap={wrapSelection}
                  onIllegible={onIllegible}
               />
            </div>

            {!isHorizontal && <GuestPanelActions />}
         </div>
         <Textarea
            className={`font-serif leading-7 text-[1rem]! disabled:opacity-60 bg-background/50! disabled:caret-transparent dark:border-none flex-1 px-6 py-3 field-sizing-fixed! ${
               focusMode
                  ? 'min-h-0 resize-none overflow-y-auto'
                  : 'min-h-90 resize-y'
            }`}
            value={
               transcriptionContent
                  ? transcriptionContent
                  : approvedTranscriptionContent
            }
            onClick={() => setModalOpen(true)}
            onChange={() => setModalOpen(true)}
            placeholder="Type your transcription here..."
         />

         {isHorizontal && <GuestPanelActions />}

         {modalOpen && (
            <SignInModal
               onClose={() => setModalOpen(false)}
               label="transcribe"
               description="Sign in to transcribe this page, save drafts and submit them for review."
            />
         )}
      </div>
   );
}

export default GuestTranscriptionPanel;

function GuestPanelActions() {
   return (
      <div className="flex gap-2 items-center justify-end opacity-50 pointer-events-none shrink-0">
         <div className="flex items-center gap-2 mr-4">
            <span>Mark as blank</span>
            <Checkbox className="border-border" />
         </div>

         <button className="px-3 py-1 text-sm border rounded hover:bg-muted">
            Preview
         </button>

         <button className="px-3 py-1 text-sm border rounded hover:bg-muted">
            Save
         </button>

         <button className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded dark:font-semibold">
            Submit
         </button>
      </div>
   );
}
