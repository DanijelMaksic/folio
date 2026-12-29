import { ClearFilters } from '@/components/shared/ClearFilters';
import { CollectionStatusType } from '@/pages/Collections';
import { DocumentStatusType } from '@/pages/Documents';
import { FunnelX, Layers, Library, SearchX, Tags } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
   search: string;
   category: string;
   status: DocumentStatusType | CollectionStatusType;
   onModalOpen: (arg: boolean) => void;
   isSignedIn: boolean;
   type: 'documents' | 'collections';
   onClearAll: () => void;
   isProgressSort: boolean;
}

function NoResultsMessage({
   search,
   category,
   status,
   onModalOpen,
   isSignedIn,
   type,
   onClearAll,
   isProgressSort,
}: Props) {
   return (
      <div className="text-[1rem] text-muted-foreground dark:text-stone-500 font-medium page-enter">
         {search && category !== '' && status !== `all-${type}` ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               <SearchX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No {type} match your search, category and filter</span>
                  <ClearFilters onClear={onClearAll} />
               </div>
            </div>
         ) : search && category !== '' ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <SearchX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No {type} match this search and category</span>
                  <ClearFilters onClear={onClearAll} />
               </div>
            </div>
         ) : category !== '' && status !== `all-${type}` ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <FunnelX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No {type} match this filter and category</span>
                  <ClearFilters onClear={onClearAll} />
               </div>
            </div>
         ) : search && status !== `all-${type}` ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <SearchX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <div className="flex flex-col items-center">
                  <span>No {type} match this search and filter</span>
                  <ClearFilters onClear={onClearAll} />
               </div>
            </div>
         ) : search ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <SearchX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <span>No results found for your search</span>
            </div>
         ) : status !== `all-${type}` ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <FunnelX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <span>No {type} match this filter</span>
            </div>
         ) : category !== '' ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               {' '}
               <Tags
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <span>No {type} in this category</span>
            </div>
         ) : isProgressSort ? (
            <div className="flex flex-col items-center mt-25 gap-2">
               <FunnelX
                  size={120}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <span>No {type} in progress</span>
            </div>
         ) : (
            <div className="flex flex-col items-center mt-25">
               {type === 'documents' && (
                  <Library
                     size={120}
                     className="text-stone-400 dark:text-stone-700"
                  />
               )}

               {type === 'collections' && (
                  <Layers
                     size={120}
                     strokeWidth={1}
                     className="text-stone-400 dark:text-stone-600"
                  />
               )}

               <span>No {type} yet</span>
               {isSignedIn ? (
                  <span>
                     <button
                        className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                        onClick={() => onModalOpen(true)}
                     >
                        {type === 'documents' && 'Upload a document'}
                        {type === 'collections' && 'Create a collection'}
                     </button>{' '}
                     {type === 'documents' && 'to start transcribing'}
                     {type === 'collections' && 'to get started'}
                  </span>
               ) : (
                  <span>
                     <Link
                        to="/sign-in"
                        className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                     >
                        Sign in
                     </Link>{' '}
                     to {type === 'documents' ? 'upload' : 'create'} {type}
                  </span>
               )}
            </div>
         )}
      </div>
   );
}

export default NoResultsMessage;
