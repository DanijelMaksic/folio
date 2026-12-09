import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AboutTab from '@/components/collections/AboutTab';
import StatisticsTab from '@/components/collections/StatisticsTab';
import CollectionDocumentsTab from '@/components/collections/CollectionDocumentsTab';
import { Dispatch, ReactElement, SetStateAction } from 'react';
import { Collection } from '@shared';
import { DocumentStatusType } from '@/pages/Documents';

interface DisplayedDocument {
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
   collection: Collection;
   totalPages: number;
   onPageChange: (page: number) => void;
   children: ReactElement;
   isPickerOpen: boolean;
   setIsPickerOpen: Dispatch<SetStateAction<boolean>>;
   collectionError?: string;
   isMyCollection: boolean;
   selectedIds: string[];
}

function CollectionTabs({
   isLoadingDocs,
   displayedDocuments,
   search,
   status,
   collection,
   page,
   totalPages,
   isPickerOpen,
   onPageChange,
   children,
   collectionError,
   isMyCollection,
   selectedIds,
   setIsPickerOpen,
}: CollectionTabsProps) {
   return (
      <Tabs defaultValue="documents">
         <div className="flex justify-between items-center gap-3">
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
               search={search}
               status={status}
               collectionError={collectionError}
               isPickerOpen={isPickerOpen}
               setIsPickerOpen={setIsPickerOpen}
               page={page}
               totalPages={totalPages}
               onPageChange={onPageChange}
               children={children}
               collection={collection}
               isMyCollection={isMyCollection}
               selectedIds={selectedIds}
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
