import { ReactNode } from 'react';

function NoSearchResults({ children }: { children: ReactNode }) {
   return (
      <div className="text-stone-500 flex flex-col items-center">
         {children}

         <span>No results found for your search</span>
      </div>
   );
}

export default NoSearchResults;
