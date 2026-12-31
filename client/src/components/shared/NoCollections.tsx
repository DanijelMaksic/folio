import { Layers } from 'lucide-react';

function NoCollections({
   onOpenCreateCollection,
   isMe,
}: {
   onOpenCreateCollection: () => void;
   isMe?: boolean;
}) {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <Layers
            size={90}
            strokeWidth={1.2}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />

         {!isMe ? (
            <span>No collections</span>
         ) : (
            <>
               {' '}
               <span>You don't have any collections yet</span>
               <div>
                  <button
                     type="button"
                     onClick={onOpenCreateCollection}
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
                  >
                     Create a collection
                  </button>{' '}
                  to get started
               </div>
            </>
         )}
      </div>
   );
}

export default NoCollections;
