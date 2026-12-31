import { FileText } from 'lucide-react';

function NoTranscriptions({ isMe }: { isMe: boolean }) {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <FileText
            size={90}
            strokeWidth={1.2}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />
         {isMe ? (
            <span>You have no approved transcriptions yet</span>
         ) : (
            <span>This user has no approved transcriptions</span>
         )}
      </div>
   );
}

export default NoTranscriptions;
