import { FileText } from 'lucide-react';

function NoTranscriptions() {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <FileText
            size={90}
            strokeWidth={1.2}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />

         <span>You haven't transcribed any documents yet</span>
      </div>
   );
}

export default NoTranscriptions;
