import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';

function SuggestCategoryTooltip() {
   return (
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
               Can't find a category? Suggest one from your dashboard.
            </p>
         </TooltipContent>
      </Tooltip>
   );
}

export default SuggestCategoryTooltip;
