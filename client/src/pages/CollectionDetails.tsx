import { useSession } from '@/lib/auth-client';
import { trpc } from '@/lib/trpc';
import { AppRouter } from '@server/trpc/router';
import { isContributor, isEditor } from '@shared';
import { TRPCClientErrorLike } from '@trpc/client';
import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import SearchBar from '@/components/shared/SearchBar';
import DeleteModal from '@/components/shared/DeleteModal';
import EditModal from '@/components/shared/EditModal';
import ActionsMenu from '@/components/shared/ActionsMenu';
import CollectionTabs from '@/components/collections/CollectionTabs';
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import DocTranscribedFilter from '@/components/documents/DocTranscribedFilter';
import { DocumentStatusType } from '@/pages/Documents';
import DocumentPicker from '@/components/collections/DocumentPicker';
import UploadDocumentModal from '@/pages/UploadDocumentModal';
import { CollectionDetailsSkeleton } from '@/components/shared/Skeletons';
import ControlsDrawer from '@/components/shared/ControlsDrawer';

type DocumentSort =
   | 'newest'
   | 'oldest'
   | 'title-asc'
   | 'most-completed'
   | 'least-completed';

const SORTS: DocumentSort[] = [
   'newest',
   'oldest',
   'title-asc',
   'most-completed',
   'least-completed',
];

const SORT_LABELS: Record<DocumentSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
   'title-asc': 'Title A–Z',
   'most-completed': 'Most completed',
   'least-completed': 'Least completed',
};

const STATUS_OPTIONS: { value: DocumentStatusType; label: string }[] = [
   { value: 'all-documents', label: 'All documents' },
   { value: 'in-progress', label: 'In progress' },
   { value: 'not-started', label: 'Not started' },
   { value: 'completed', label: 'Completed' },
];

const SORT_OPTIONS = SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }));

const VALID_STATUSES: DocumentStatusType[] = [
   'all-documents',
   'in-progress',
   'not-started',
   'completed',
];

const TABS = ['documents', 'about', 'statistics'] as const;

type Tab = (typeof TABS)[number];

function CollectionDetails() {
   const [serverError, setServerError] = useState('');
   const [deleteError, setDeleteError] = useState('');
   const [isEditOpen, setIsEditOpen] = useState(false);
   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
   const [isPickerOpen, setIsPickerOpen] = useState(false);
   const [collectionError, setCollectionError] = useState('');
   const [isUploadOpen, setIsUploadOpen] = useState(false);
   const [toggled, setToggled] = useState<Record<string, boolean>>({});

   const { id: collectionId } = useParams<{ id: string }>();
   const [searchParams, setSearchParams] = useSearchParams();
   const { data: session } = useSession();
   const user = session?.user;
   const navigate = useNavigate();
   const canTranscribe = isContributor(user?.globalRole);
   const editor = isEditor(user?.globalRole);
   const [search, setSearch] = useState('');
   const [debouncedSearch, setDebouncedSearch] = useState('');

   const PAGE_SIZE = 20;
   const [page, setPage] = useState(1);

   const utils = trpc.useUtils();

   const rawTab = searchParams.get('tab');
   const tab: Tab = TABS.includes(rawTab as Tab)
      ? (rawTab as Tab)
      : 'documents';

   const rawSort = searchParams.get('sort') as DocumentSort | null;
   const sort: DocumentSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const rawStatus = searchParams.get('status') as DocumentStatusType | null;
   const status: DocumentStatusType =
      rawStatus && VALID_STATUSES.includes(rawStatus)
         ? rawStatus
         : 'all-documents';

   useEffect(() => {
      const t = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(t);
   }, [search]);

   const { data: collection, isLoading: isLoadingCollection } =
      trpc.collections.getById.useQuery({
         id: collectionId!,
      });

   // reset page when search changes
   useEffect(() => {
      setPage(1);
   }, [debouncedSearch]);

   const handleSetSort = (newSort: DocumentSort) => {
      setPage(1);
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         return next;
      });
   };

   const handleSetStatus = (newStatus: DocumentStatusType) => {
      setPage(1);
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newStatus === 'all-documents') next.delete('status');
         else next.set('status', newStatus);
         return next;
      });
   };

   const handleClearAll = () => {
      setPage(1);
      setSearch('');
      setDebouncedSearch('');
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            next.delete('status');
            next.delete('search');
            return next;
         },
         { replace: true },
      );
   };

   const { data, isLoading: isLoadingDocs } = trpc.documents.list.useQuery(
      {
         collectionId: collectionId!,
         search: debouncedSearch || undefined,
         page,
         status,
         limit: PAGE_SIZE,
         sort,
      },
      { placeholderData: (prev) => prev },
   );

   const displayedDocuments = data?.documents;
   const totalPages = data?.totalPages ?? 1;

   const isMyCollection = collection?.createdBy === user?.id;
   const isEditorOrMe = canTranscribe && (isMyCollection || editor);

   const handleToggle = (id: string, wasIn: boolean) =>
      setToggled((prev) => {
         if (id in prev) {
            const { [id]: _removed, ...rest } = prev;
            return rest;
         }
         return { ...prev, [id]: wasIn };
      });

   const handleClose = () => {
      setIsPickerOpen(false);
      setCollectionError('');
      setToggled({});
   };

   const updateDocuments = trpc.collections.updateDocuments.useMutation({
      onSuccess: () => {
         utils.documents.list.invalidate();
         utils.collections.getStats.invalidate();
         utils.collections.list.invalidate();
         utils.documents.getCurrentUserDocuments.invalidate();
         handleClose();
      },
      onError: (err: TRPCClientErrorLike<AppRouter>) =>
         setCollectionError(err.message),
   });

   const editCollection = trpc.collections.update.useMutation({
      onSuccess: () => {
         utils.collections.getById.invalidate({ id: collectionId! });
         utils.collections.list.invalidate();
         setIsEditOpen(false);
         setServerError('');
      },
      onError: (err) => {
         const issues = err.data?.zodError;
         const firstIssue =
            issues?.find((i) => i.path[0] === 'title') ??
            issues?.find((i) => i.path[0] === 'description') ??
            issues?.[0];
         setServerError(firstIssue?.message ?? err.message);
      },
   });

   const deleteCollection = trpc.collections.delete.useMutation({
      onSuccess: () => {
         navigate('/collections', { replace: true });
      },
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         setDeleteError(err.message);
      },
   });

   const handleDelete = async () => {
      deleteCollection.mutate({ id: collectionId as string });
   };

   function handleTabChange(value: string) {
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (value === 'documents') next.delete('tab');
            else next.set('tab', value);
            return next;
         },
         { replace: true },
      );
   }

   const handleSave = () => {
      const ids = Object.keys(toggled);
      updateDocuments.mutate({
         collectionId: collectionId!,
         addIds: ids.filter((id) => !toggled[id]),
         removeIds: ids.filter((id) => toggled[id]),
      });
   };

   const handleClosePicker = () => {
      setIsPickerOpen(false);
   };

   const hasActiveFilter =
      status !== 'all-documents' || !!debouncedSearch || sort !== 'newest';

   const isProgressSort =
      sort === 'most-completed' || sort === 'least-completed';

   const [animateIn] = useState(isLoadingCollection);

   if (isLoadingCollection) return <CollectionDetailsSkeleton />;

   if (!collection) return <p>Collection not found</p>;

   const showControls =
      tab === 'documents' && (!!displayedDocuments?.length || hasActiveFilter);

   return (
      <div
         className={`max-w-full pt-3 pb-12 px-20 tablet:px-4 mb-6 mt-2 ${animateIn ? 'page-enter' : ''}`}
      >
         <h1 className="text-2xl font-semibold">{collection.title}</h1>

         {collectionId && (
            <CollectionTabs
               isLoadingDocs={isLoadingDocs}
               search={debouncedSearch}
               status={status}
               displayedDocuments={displayedDocuments}
               collection={collection}
               onTabChange={handleTabChange}
               tab={tab}
               page={page}
               totalPages={totalPages}
               onPageChange={setPage}
               isEditorOrMe={isEditorOrMe}
               onAddDocuments={() => setIsPickerOpen(true)}
               onClearAll={handleClearAll}
               isProgressSort={isProgressSort}
               inputValue={search}
               setInputValue={setSearch}
            >
               <div className="flex items-center justify-end gap-3 phone-lg:min-w-0 phone-lg:flex-1">
                  {showControls && (
                     <div className="flex items-center justify-end gap-3 phone-lg:min-w-0 phone-lg:flex-1">
                        <div className="contents phone-lg:block phone-lg:min-w-0 phone-lg:flex-1 phone:hidden">
                           <SearchBar
                              placeholder="Search documents..."
                              value={search}
                              onChange={setSearch}
                           />
                        </div>

                        <ControlsDrawer
                           status={status}
                           sort={sort}
                           statusOptions={STATUS_OPTIONS}
                           sortOptions={SORT_OPTIONS}
                           onSetStatus={handleSetStatus}
                           onSetSort={handleSetSort}
                           onClearAll={handleClearAll}
                        />

                        <div className="tablet-sm:hidden">
                           <DocTranscribedFilter
                              onSetStatus={handleSetStatus}
                              status={status}
                           />{' '}
                        </div>

                        <div className="flex items-center gap-2.5 tablet-sm:hidden">
                           <span className="pl-3">
                              <ArrowUpDown
                                 className="text-stone-500"
                                 size={20}
                              />
                           </span>

                           <DropdownMenu modal={false}>
                              <DropdownMenuTrigger
                                 render={
                                    <Button
                                       variant="outline"
                                       className="justify-between min-w-41"
                                    >
                                       {SORT_LABELS[sort]}
                                       <ChevronDown className="size-4 text-muted-foreground" />
                                    </Button>
                                 }
                              />
                              <DropdownMenuContent align="end">
                                 {SORTS.map((s) => (
                                    <DropdownMenuItem
                                       key={s}
                                       onClick={() => handleSetSort(s)}
                                    >
                                       {SORT_LABELS[s]}
                                       {s === sort && (
                                          <Check className="ml-auto size-4" />
                                       )}
                                    </DropdownMenuItem>
                                 ))}
                              </DropdownMenuContent>
                           </DropdownMenu>
                        </div>
                     </div>
                  )}
                  <ActionsMenu
                     show={canTranscribe && (isMyCollection || editor)}
                     onAddDocuments={() => setIsPickerOpen(true)}
                     onEdit={() => setIsEditOpen(true)}
                     onDelete={() => setIsDeleteOpen(true)}
                  />
               </div>
            </CollectionTabs>
         )}

         {isEditOpen && (
            <EditModal
               heading="Edit Collection"
               isPending={editCollection.isPending}
               hasCategory
               initialCategoryId={collection.categoryId}
               onEdit={(values, categoryId, isFeatured) =>
                  editCollection.mutate({
                     id: collectionId!,
                     ...values,
                     categoryId,
                     isFeatured,
                  })
               }
               initialTitle={collection.title}
               initialDescription={collection.description ?? ''}
               serverError={serverError}
               hasDescription={true}
               featuredAt={collection.featuredAt}
               onClose={() => {
                  setIsEditOpen(false);
                  setServerError('');
               }}
            />
         )}

         {isDeleteOpen && (
            <DeleteModal
               heading="Delete Collection"
               description="Are you sure you want to delete this collection? This action cannot be undone."
               error={deleteError}
               isPending={deleteCollection.isPending}
               onDelete={handleDelete}
               onClose={() => {
                  setIsDeleteOpen(false);
                  setDeleteError('');
               }}
            />
         )}

         {isPickerOpen && (
            <DocumentPicker
               onToggle={handleToggle}
               error={collectionError}
               addToColPending={updateDocuments.isPending}
               onSave={handleSave}
               onOpenUploadModal={() => {
                  setIsUploadOpen(true);
                  setTimeout(handleClosePicker, 50);
               }}
               onClose={handleClose}
               collectionId={collectionId}
               toggled={toggled}
            />
         )}

         {isUploadOpen && (
            <UploadDocumentModal
               onClose={() => setIsUploadOpen(false)}
               isLoading={isLoadingDocs}
            />
         )}
      </div>
   );
}

export default CollectionDetails;
