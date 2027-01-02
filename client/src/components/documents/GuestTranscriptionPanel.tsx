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

   const toolbar = (
      <TranscriptionToolbar
         disabled={true}
         onWrap={wrapSelection}
         onIllegible={onIllegible}
      />
   );

   return (
      <div
         className={`@container bg-background dark:bg-muted rounded-md px-4 py-3 flex-1 h-full flex flex-col gap-3 shadow-lg ${
            focusMode ? 'min-h-0 overflow-hidden' : ''
         }`}
      >
         <div className="grid grid-cols-[auto_auto] justify-between gap-6 @max-lg:grid-cols-1 @max-lg:gap-3 tablet-sm:grid-cols-1 tablet-sm:gap-3 items-center shrink-0">
            <div className="flex tablet-sm:flex-col tablet-sm:items-baseline tablet-sm:gap-3 items-center gap-6">
               <h2 className="text-lg font-medium pt-1">Transcription</h2>

               <div className="phone:hidden">{toolbar}</div>
            </div>

            {!isHorizontal && <GuestPanelActions />}

            <div className="hidden phone:block">{toolbar}</div>
         </div>

         <Textarea
            className={`font-serif leading-7 text-[1rem]! disabled:opacity-60 bg-background/50! disabled:caret-transparent dark:border-none flex-1 px-6 py-3 field-sizing-fixed! scrollbar ${
               focusMode
                  ? 'min-h-0 resize-none overflow-y-auto'
                  : 'min-h-90 resize-y'
            }`}
            value={transcriptionContent || approvedTranscriptionContent || ''}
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
      <div
         inert
         className="flex flex-wrap phone:flex-col gap-2 items-center justify-end opacity-50 shrink-0"
      >
         <div className="flex items-center gap-2 mr-4 phone:mr-0 phone:w-full phone:justify-end">
            <span>Mark as blank</span>
            <Checkbox className="border-border" />
         </div>

         <button className="px-3 py-1 phone:hidden text-sm border rounded">
            Preview
         </button>
         <button className="px-3 py-1 phone:hidden text-sm border rounded">
            Save
         </button>
         <button className="px-3 py-1 text-sm bg-primary text-primary-foreground rounded dark:font-semibold phone:w-full phone:py-2">
            Submit
         </button>

         <div className="hidden phone:grid grid-cols-2 gap-3 w-full">
            <button className="px-3 py-2 text-sm border rounded">
               Preview
            </button>
            <button className="px-3 py-2 text-sm border rounded">Save</button>
         </div>
      </div>
   );
}
