import { MessageSquareText } from 'lucide-react';

function NoNotes({ type }: { type?: string }) {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <MessageSquareText
            size={90}
            strokeWidth={1.2}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />

         <span>
            {type === 'doc-page'
               ? 'Nobody has written a note for this page yet'
               : "You haven't written any notes yet"}
         </span>
      </div>
   );
}

export default NoNotes;
