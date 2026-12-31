import { Library } from 'lucide-react';

function NoDocuments({
   onOpenUploadModal,
   isMe,
}: {
   onOpenUploadModal: () => void;
   isMe?: boolean;
}) {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <Library
            size={90}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />

         {!isMe ? (
            <span>No documents</span>
         ) : (
            <>
               {' '}
               <span>You don't have any documents yet</span>
               <div>
                  <button
                     type="button"
                     onClick={onOpenUploadModal}
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
                  >
                     Upload a document
                  </button>{' '}
                  to get started
               </div>
            </>
         )}
      </div>
   );
}

export default NoDocuments;
