import { Checkbox } from '@/components/ui/checkbox';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';

interface Props {
   isSubmitted: boolean;
   preview: boolean;
   isBlank: boolean;
   setIsBlank: (value: boolean) => void;
   setPreview: (value: boolean) => void;
   isSaving: boolean;
   transcriptionContent: string;
   handleSave: () => void;
   hasContent: boolean;
   setIsSubmitOpen: (value: boolean) => void;
   isSubmitting: boolean;
}

function TranscriptionPanelActions({
   isSubmitted,
   preview,
   isBlank,
   setIsBlank,
   setPreview,
   isSaving,
   transcriptionContent,
   handleSave,
   hasContent,
   setIsSubmitOpen,
   isSubmitting,
}: Props) {
   return (
      <div className="flex flex-wrap phone:flex-col gap-2 items-center justify-end shrink-0">
         {' '}
         {!isSubmitted && (
            <>
               {!preview && (
                  <div className="flex items-center gap-2 mr-4 phone:mr-0 phone:w-full phone:justify-end">
                     <label htmlFor="blank-checkbox">Mark as blank</label>
                     <Checkbox
                        onCheckedChange={(v) => setIsBlank(v === true)}
                        className="border-border"
                        id="blank-checkbox"
                        name="blank-checkbox"
                        checked={isBlank}
                     />
                  </div>
               )}

               <button
                  className="px-3 py-1 phone:hidden text-sm border disabled:pointer-events-none rounded hover:bg-muted dark:hover:bg-input/30 disabled:opacity-50"
                  onClick={() => setPreview(!preview)}
                  disabled={isSaving || !transcriptionContent.trim() || isBlank}
               >
                  {preview ? 'Edit' : 'Preview'}
               </button>

               <Tooltip>
                  <TooltipTrigger
                     render={
                        <button
                           className="px-3 py-1 phone:hidden text-sm border disabled:pointer-events-none rounded hover:bg-muted disabled:opacity-50 dark:hover:bg-input/30"
                           onClick={handleSave}
                           disabled={isSaving || !hasContent}
                        >
                           {isSaving ? 'Saving...' : 'Save'}
                        </button>
                     }
                  />
                  <TooltipContent>
                     <p className="max-w-44">
                        {' '}
                        {navigator.platform === 'Win32' ? 'Ctrl+S' : 'Cmd+S'}
                     </p>
                  </TooltipContent>
               </Tooltip>

               <button
                  className="px-3 py-1 text-sm bg-primary text-primary-foreground disabled:pointer-events-none rounded dark:font-semibold hover:opacity-90 disabled:opacity-50 phone:w-full phone:py-2"
                  onClick={() => setIsSubmitOpen(true)}
                  disabled={isSubmitting || !hasContent}
               >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
               </button>

               <div className="hidden phone:grid grid-cols-2 gap-3 w-full">
                  <button
                     className="px-3 py-2 text-sm border disabled:pointer-events-none rounded hover:bg-muted dark:hover:bg-input/30 disabled:opacity-50"
                     onClick={() => setPreview(!preview)}
                     disabled={
                        isSaving || !transcriptionContent.trim() || isBlank
                     }
                  >
                     {preview ? 'Edit' : 'Preview'}
                  </button>

                  <button
                     className="px-3 py-2 text-sm border disabled:pointer-events-none rounded hover:bg-muted disabled:opacity-50 dark:hover:bg-input/30"
                     onClick={handleSave}
                     disabled={isSaving || !hasContent}
                  >
                     {isSaving ? 'Saving...' : 'Save'}
                  </button>
               </div>
            </>
         )}
      </div>
   );
}

export default TranscriptionPanelActions;
