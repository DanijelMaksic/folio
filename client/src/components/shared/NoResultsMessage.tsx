import { CollectionStatusType } from '@/pages/Collections';
import { DocumentStatusType } from '@/pages/Documents';
import { Layers, Library } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
   search: string;
   category: string;
   status: DocumentStatusType | CollectionStatusType;
   onModalOpen: (arg: boolean) => void;
   isSignedIn: boolean;
   type: 'documents' | 'collections';
}

function NoResultsMessage({
   search,
   category,
   status,
   onModalOpen,
   isSignedIn,
   type,
}: Props) {
   return (
      <div className="text-[1rem] text-muted-foreground dark:text-stone-500 font-medium">
         {search && category !== '' && status !== `all-${type}` ? (
            <NoResults
               message={`No ${type} match your search, category and filter`}
               type={type}
            />
         ) : search && category !== '' ? (
            <NoResults
               message={`No ${type} match this search and category`}
               type={type}
            />
         ) : category !== '' && status !== `all-${type}` ? (
            <NoResults
               message={`No ${type} match this filter and category`}
               type={type}
            />
         ) : search && status !== `all-${type}` ? (
            <NoResults
               message={`No ${type} match this search and filter`}
               type={type}
            />
         ) : search ? (
            <NoResults
               message={`No results found for this search`}
               type={type}
            />
         ) : status !== `all-${type}` ? (
            <NoResults message={`No ${type} match this filter`} type={type} />
         ) : category !== '' ? (
            <NoResults message={`No ${type} in this category`} type={type} />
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

function NoResults({
   message,
   type,
}: {
   message: string;
   type: 'documents' | 'collections';
}) {
   return (
      <div className="flex flex-col items-center mt-25 gap-2">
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

         <span>{message}</span>
      </div>
   );
}

export default NoResultsMessage;
