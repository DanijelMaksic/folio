import PageCard from '@/components/documents/PageCard';
import AppPagination from '@/components/shared/AppPagination';
import { StatusType } from '@/pages/DocumentPages';
import { Files } from 'lucide-react';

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
}: PagesTabProps) {
   return (
      <>
         {isReady && (
            <>
               {isLoadingPages ? (
                  <p>Loading pages...</p>
               ) : !pages.length ? (
                  <div className="flex flex-col items-center justify-center mt-25 gap-3">
                     <Files
                        size={120}
                        strokeWidth={1}
                        className="text-stone-400 dark:text-stone-600"
                     />

                     <div className="text-[1rem] text-muted-foreground dark:text-stone-500 font-medium">
                        {search && status !== 'all-pages' ? (
                           'No pages match your search and filter'
                        ) : search ? (
                           `No results found for your search`
                        ) : status !== 'all-pages' ? (
                           'No pages match this filter'
                        ) : (
                           <div className="flex flex-col items-center">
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
                  </div>
               ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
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
