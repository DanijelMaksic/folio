import { DocumentCard } from '@/components/documents/DocumentCard';
import AppPagination from '@/components/shared/AppPagination';
import { ClearFilters } from '@/components/shared/ClearFilters';
import { DocumentStatusType } from '@/pages/Documents';
import { AppRouter } from '@server/trpc/router';
import { Collection } from '@shared';
import { FunnelX, Layers, SearchX } from 'lucide-react';
import { ReactElement } from 'react';
import type { inferRouterOutputs } from '@trpc/server';
import SearchBar from '@/components/shared/SearchBar';

export type DisplayedDocument =
   inferRouterOutputs<AppRouter>['documents']['list']['documents'][number];

interface Props {
   isLoadingDocs: boolean;
   displayedDocuments: DisplayedDocument[] | undefined;
   search: string;
   status: DocumentStatusType;
   page: number;
   collection: Collection;
   totalPages: number;
   onPageChange: (page: number) => void;
   children?: ReactElement;
   isEditorOrMe: boolean;
   onAddDocuments: () => void;
   onClearAll: () => void;
   isProgressSort: boolean;
   inputValue: string;
   setInputValue: (value: string) => void;
}

function CollectionDocumentsTab({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   page,
   totalPages,
   onPageChange,
   isEditorOrMe,
   onAddDocuments,
   onClearAll,
   isProgressSort,
   inputValue,
   setInputValue,
}: Props) {
   return (
      <div className="space-y-4">
         {(!!displayedDocuments?.length ||
            !!inputValue ||
            !!search ||
            status !== 'all-documents') && (
            <div className="hidden phone:block">
               <SearchBar
                  placeholder="Search documents..."
                  value={inputValue}
                  onChange={setInputValue}
               />
            </div>
         )}

         {isLoadingDocs ? (
            <p className="text-muted-foreground">Loading documents...</p>
         ) : !displayedDocuments?.length ? (
            <div className="text-muted-foreground">
               {search && status !== 'all-documents' ? (
                  <div className="flex flex-col items-center mt-25 gap-2">
                     {' '}
                     <SearchX
                        size={120}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700"
                     />
                     <div className="flex flex-col items-center">
                        <span>No documents match this search and filter</span>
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
               ) : status !== `all-documents` ? (
                  <div className="flex flex-col items-center mt-25 gap-2">
                     {' '}
                     <FunnelX
                        size={120}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700"
                     />
                     <span>No documents match this filter</span>
                  </div>
               ) : isProgressSort ? (
                  <div className="flex flex-col items-center mt-25 gap-2">
                     <FunnelX
                        size={120}
                        strokeWidth={1.2}
                        className="text-stone-400 dark:text-stone-700"
                     />
                     <span>No documents in progress</span>
                  </div>
               ) : (
                  <div className="flex flex-col items-center justify-center mt-25 gap-3">
                     <Layers
                        size={120}
                        strokeWidth={1}
                        className="text-stone-400 dark:text-stone-600"
                     />

                     <div className="flex flex-col items-center text-[1rem] dark:text-stone-500">
                        <span>This collection is empty</span>
                        {isEditorOrMe && (
                           <div>
                              {' '}
                              <button
                                 type="button"
                                 onClick={onAddDocuments}
                                 className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                              >
                                 Add a document
                              </button>
                              <span> to see it here</span>
                           </div>
                        )}
                     </div>
                  </div>
               )}
            </div>
         ) : (
            <div className="grid grid-cols-6 laptop:grid-cols-5 tablet:grid-cols-4 tablet-sm:grid-cols-3 phone:grid-cols-2 gap-4 tablet-sm:gap-2 phone-lg:gap-1.5 transition-opacity duration-150">
               {displayedDocuments.map((document) => (
                  <DocumentCard document={document} key={document.id} />
               ))}
            </div>
         )}

         {!!displayedDocuments?.length && (
            <AppPagination
               currentPage={page}
               totalPages={totalPages}
               onPageChange={onPageChange}
            />
         )}
      </div>
   );
}

export default CollectionDocumentsTab;
