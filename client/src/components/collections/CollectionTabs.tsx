import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AboutTab from '@/components/collections/AboutTab';
import StatisticsTab from '@/components/collections/StatisticsTab';
import CollectionDocumentsTab from '@/components/collections/CollectionDocumentsTab';
import { ReactElement } from 'react';
import { Collection } from '@shared';
import { DocumentStatusType } from '@/pages/Documents';

export interface DisplayedDocument {
   id: string;
   createdAt: string;
   updatedAt: string;
   title: string;
   description: string | null;
   uploadedBy: string;
   status: 'processing' | 'ready' | 'failed';
   collectionId: string | null;
   uploaderName: string | null;
   categoryName: string | null;
   categorySlug: string | null;
   coverImageUrl: string | null;
   pageCount: number;
}

export interface CollectionTabsProps {
   isLoadingDocs: boolean;
   displayedDocuments: DisplayedDocument[] | undefined;
   search: string;
   status: DocumentStatusType;
   page: number;
   tab: 'documents' | 'about' | 'statistics';
   collection: Collection;
   totalPages: number;
   onTabChange: (tab: string) => void;
   onPageChange: (page: number) => void;
   children?: ReactElement;
   isEditorOrMe: boolean;
   onAddDocuments: () => void;
   onClearAll: () => void;
   isProgressSort: boolean;
   inputValue: string;
   setInputValue: (value: string) => void;
}

function CollectionTabs({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   collection,
   tab,
   page,
   totalPages,
   onTabChange,
   onPageChange,
   children,
   isEditorOrMe,
   onAddDocuments,
   onClearAll,
   isProgressSort,
   inputValue,
   setInputValue,
}: CollectionTabsProps) {
   return (
      <Tabs
         defaultValue="documents"
         value={tab}
         onValueChange={(value) => onTabChange(String(value))}
      >
         <div className="flex justify-between items-center gap-3 mb-2 mt-3">
            <TabsList>
               <TabsTrigger value="documents">Documents</TabsTrigger>
               <TabsTrigger value="about">About</TabsTrigger>
               <TabsTrigger value="statistics">Statistics</TabsTrigger>
            </TabsList>

            {children}
         </div>

         <TabsContent value="documents">
            <CollectionDocumentsTab
               isLoadingDocs={isLoadingDocs}
               displayedDocuments={displayedDocuments}
               inputValue={inputValue}
               setInputValue={setInputValue}
               search={search}
               status={status}
               page={page}
               totalPages={totalPages}
               onPageChange={onPageChange}
               collection={collection}
               isEditorOrMe={isEditorOrMe}
               onAddDocuments={onAddDocuments}
               onClearAll={onClearAll}
               isProgressSort={isProgressSort}
            />
         </TabsContent>
         <TabsContent value="about">
            <AboutTab collection={collection} />
         </TabsContent>
         <TabsContent value="statistics">
            <StatisticsTab collectionId={collection.id} />
         </TabsContent>
      </Tabs>
   );
}

export default CollectionTabs;
