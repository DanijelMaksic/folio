import { MessageSquareText } from 'lucide-react';

function NoNotes({ type, isMe }: { type?: string; isMe?: boolean }) {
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
               : isMe
                 ? 'No notes'
                 : "You haven't written any notes yet"}
         </span>
      </div>
   );
}

export default NoNotes;
