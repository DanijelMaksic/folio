import PageCard from '@/components/documents/PageCard';
import AppPagination from '@/components/shared/AppPagination';
import { ClearFilters } from '@/components/shared/ClearFilters';
import SearchBar from '@/components/shared/SearchBar';
import { StatusType } from '@/pages/DocumentPages';
import { Files, FunnelX, SearchX } from 'lucide-react';
import { Dispatch } from 'react';

interface Page {
   id: string;
   createdAt: string;
   title: string;
   pageNumber: number;
   imageUrl: string;
   approvedTranscriptionCount: number;
}

interface PagesTabProps {
   isReady: boolean;
   pages: Page[];
   isLoadingPages: boolean;
   search: string;
   status: StatusType;
   documentId: string | undefined;
   currentPage: number;
   totalPages: number;
   onPageChange: (newNumber: number) => void;
   onAddPages: () => void;
   isMyDocument: boolean;
   onClearAll: () => void;
   inputValue: string;
   setInputValue: Dispatch<React.SetStateAction<string>>;
}

function PagesTab({
   isReady,
   pages,
   isLoadingPages,
   search,
   status,
   documentId,
   totalPages,
   currentPage,
   onPageChange,
   onAddPages,
   isMyDocument,
   onClearAll,
   inputValue,
   setInputValue,
}: PagesTabProps) {
   return (
      <>
         {isReady && (
            <>
               <div className="hidden phone:block mb-6">
                  <SearchBar
                     placeholder="Search pages..."
                     value={inputValue}
                     onChange={setInputValue}
                  />
               </div>

               {isLoadingPages ? (
                  <p>Loading pages...</p>
               ) : !pages.length ? (
                  <div className="text-[1rem] text-muted-foreground dark:text-stone-500 font-medium">
                     {search && status !== 'all-pages' ? (
                        <div className="flex flex-col items-center mt-25 gap-2">
                           {' '}
                           <SearchX
                              size={120}
                              strokeWidth={1.2}
                              className="text-stone-400 dark:text-stone-700"
                           />
                           <div className="flex flex-col items-center">
                              <span>No pages match this search and filter</span>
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
                     ) : status !== 'all-pages' ? (
                        <div className="flex flex-col items-center mt-25 gap-2">
                           {' '}
                           <FunnelX
                              size={120}
                              strokeWidth={1.2}
                              className="text-stone-400 dark:text-stone-700"
                           />
                           <span>No pages match this filter</span>
                        </div>
                     ) : (
                        <div className="flex flex-col items-center mt-25">
                           <Files
                              size={120}
                              strokeWidth={1}
                              className="text-stone-400 dark:text-stone-600"
                           />

                           <span>This document is empty</span>
                           {isMyDocument && (
                              <span>
                                 <button
                                    className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                                    onClick={onAddPages}
                                 >
                                    Add pages
                                 </button>{' '}
                                 to get started
                              </span>
                           )}
                        </div>
                     )}
                  </div>
               ) : (
                  <div className="grid phone:grid-cols-2 tablet-sm:grid-cols-3 tablet:grid-cols-4 grid-cols-5 gap-4 tablet-sm:gap-2 phone:gap-1.5">
                     {pages.map((page) => (
                        <PageCard
                           page={page}
                           documentId={documentId!}
                           key={page.id}
                        />
                     ))}
                  </div>
               )}

               {!!pages.length && (
                  <AppPagination
                     currentPage={currentPage}
                     totalPages={totalPages}
                     onPageChange={onPageChange}
                  />
               )}
            </>
         )}
      </>
   );
}

export default PagesTab;
