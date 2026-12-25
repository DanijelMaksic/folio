import { Button } from '@/components/ui/button';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';

function TranscriptionPanelStatus({
   status,
   onReasonOpen,
   rejectionReason,
}: {
   status: 'draft' | 'submitted' | 'approved' | 'rejected';
   onReasonOpen: () => void;
   rejectionReason: string | null;
}) {
   return (
      <div className="text-sm text-muted-foreground capitalize flex gap-2 @max-lg:justify-end">
         <div className="italic self-end flex items-center gap-3">
            <div>
               <span>Status: </span>
               <span
                  data-testid="transcription-status"
                  className={
                     status === 'rejected' ? 'text-error dark:text-red-400' : ''
                  }
               >
                  {status}
               </span>
            </div>

            {status === 'rejected' && rejectionReason && (
               <Button
                  variant="destructive"
                  onClick={onReasonOpen}
                  className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200 not-italic h-8"
               >
                  View reason
               </Button>
            )}
         </div>

         {status === 'submitted' && (
            <Tooltip>
               <TooltipTrigger
                  render={
                     <button
                        type="button"
                        className="border border-border rounded-full px-1.5 text-stone-600"
                     >
                        ?
                     </button>
                  }
               />
               <TooltipContent>
                  <p className="max-w-44">
                     Submitted transcriptions are reviewed by an editor before
                     they’re published.
                  </p>
               </TooltipContent>
            </Tooltip>
         )}
      </div>
   );
}

export default TranscriptionPanelStatus;
