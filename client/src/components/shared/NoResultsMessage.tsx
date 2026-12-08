import { CollectionStatusType } from '@/pages/Collections';
import { DocumentStatusType } from '@/pages/Documents';
import { Library } from 'lucide-react';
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
            />
         ) : search && category !== '' ? (
            <NoResults message={`No ${type} match this search and category`} />
         ) : category !== '' && status !== `all-${type}` ? (
            <NoResults message={`No ${type} match this filter and category`} />
         ) : search && status !== `all-${type}` ? (
            <NoResults message={`No ${type} match this search and filter`} />
         ) : search ? (
            <NoResults message={`No results found for this search`} />
         ) : status !== `all-${type}` ? (
            <NoResults message={`No ${type} match this filter`} />
         ) : category !== '' ? (
            <NoResults message={`No ${type} in this category`} />
         ) : (
            <div className="flex flex-col items-center mt-25">
               <Library
                  size={120}
                  className="text-stone-400 dark:text-stone-700"
               />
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

function NoResults({ message }: { message: string }) {
   return (
      <div className="flex flex-col items-center mt-25">
         <Library size={120} className="text-stone-400 dark:text-stone-700" />
         <span>{message}</span>
      </div>
   );
}

export default NoResultsMessage;
