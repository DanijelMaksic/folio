import { Layers } from 'lucide-react';

function NoCollections() {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         <Layers
            size={90}
            strokeWidth={1.2}
            className="text-stone-400 dark:text-stone-700 mb-1"
         />

         <span>You don't have any collections yet</span>
         <div>
            <button
               type="button"
               onClick={() => {
                  // setIsUploadOpen();
                  // setTimeout(onClose, 50);
               }}
               className="text-primary underline underline-offset-4 hover:text-primary-hover transition-opacity"
            >
               Create a collection
            </button>{' '}
            to get started
         </div>
      </div>
   );
}

export default NoCollections;
