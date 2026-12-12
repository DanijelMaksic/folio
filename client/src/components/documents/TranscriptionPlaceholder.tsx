import { FileText } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

function TranscriptionPlaceholder({ type }: { type: string }) {
   // type prop represents the role of the user who looks at the placeholder

   const [searchParams, setSearchParams] = useSearchParams();

   return (
      <div className="flex items-center justify-center flex-col gap-1 shadow-lg rounded-md h-full py-32 bg-background dark:bg-muted">
         <FileText
            size={120}
            strokeWidth={0.9}
            className="text-stone-400 dark:text-stone-600"
         />
         <div className="flex flex-col justify-center items-center text-muted-foreground/80">
            <h2 className="text-lg">No transcriptions yet...</h2>

            {type === 'not-signed-in' && (
               <Link
                  to="/sign-in"
                  className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
               >
                  Sign in to contribute
               </Link>
            )}

            {type === 'contributor' && (
               <div className="text-[1rem]">
                  <span>Be first to contribute. </span>
                  <button
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                     onClick={() => setSearchParams({ tab: 'transcribe' })}
                  >
                     Start transcribing
                  </button>
               </div>
            )}
         </div>
      </div>
   );
}

export default TranscriptionPlaceholder;
