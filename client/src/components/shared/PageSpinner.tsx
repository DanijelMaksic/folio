import { Loader2 } from 'lucide-react';

function PageSpinner() {
   return (
      <div
         role="status"
         className="flex h-full min-h-[50vh] items-center justify-center "
      >
         <Loader2
            aria-hidden="true"
            className="size-20 text-stone-500 motion-safe:animate-spin mb-20"
         />
         <span className="sr-only">Loading</span>
      </div>
   );
}

export default PageSpinner;
