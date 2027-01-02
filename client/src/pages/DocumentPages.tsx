import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { trpc } from '../lib/trpc';
import { useSession } from '../lib/auth-client';
import { isContributor, isEditor } from '@shared';
import { useEffect, useState } from 'react';
import { TRPCClientErrorLike } from '@trpc/client';
import { AppRouter } from '@server/trpc/router';
import DeleteModal from '@/components/shared/DeleteModal';
import EditModal from '@/components/shared/EditModal';
import ActionsMenu from '@/components/shared/ActionsMenu';
import { useViewerStore } from '@/store/useViewerStore';
import { ArrowUpDown, Check, ChevronDown, Loader2 } from 'lucide-react';
import AddPagesModal from '@/components/documents/AddPagesModal';
import TranscriptionFilter from '@/components/documents/TranscriptionFilter';
import { Link } from 'react-router-dom';
import SearchBar from '@/components/shared/SearchBar';
import DocumentTabs from '@/components/documents/DocumentTabs';
import {
   Breadcrumb,
   BreadcrumbItem,
   BreadcrumbLink,
   BreadcrumbList,
   BreadcrumbPage,
   BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import CreateCollectionModal from '@/components/collections/CreateCollectionModal';
import CollectionPicker from '@/components/documents/CollectionPicker';
import { DocumentDetailsSkeleton } from '@/components/shared/Skeletons';
import ControlsDrawer from '@/components/shared/ControlsDrawer';

export type SortType = 'asc' | 'desc';
const SORTS: SortType[] = ['asc', 'desc'];

export type StatusType = 'all-pages' | 'transcribed' | 'not-transcribed';

const SORT_LABELS: Record<SortType, string> = {
   asc: 'First to last',
   desc: 'Last to first',
};

const STATUS_OPTIONS: { value: StatusType; label: string }[] = [
   { value: 'all-pages', label: 'All pages' },
   { value: 'transcribed', label: 'Transcribed' },
   { value: 'not-transcribed', label: 'Not transcribed' },
];

const SORT_OPTIONS = SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }));

const VALID_STATUSES: StatusType[] = [
   'all-pages',
   'transcribed',
   'not-transcribed',
];

const TABS = ['pages', 'about', 'statistics'] as const;

type Tab = (typeof TABS)[number];

function DocumentPages() {
   const [isEditOpen, setIsEditOpen] = useState(false);
   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
   const [isAddPagesOpen, setIsAddPagesOpen] = useState(false);
   const [isPickerOpen, setIsPickerOpen] = useState(false);
   const [isCreateOpen, setIsCreateOpen] = useState(false);

   const [deleteError, setDeleteError] = useState('');
   const [collectionError, setCollectionError] = useState('');
   const [serverError, setServerError] = useState('');

   const [selectedCollectionId, setSelectedCollectionId] = useState<
      string | null
   >(null);
   const { resetViewerState } = useViewerStore();
   const [searchParams, setSearchParams] = useSearchParams();

   const { id: documentId } = useParams<{ id: string }>();
   const { data: session } = useSession();
   const user = session?.user;
   const navigate = useNavigate();

   const rawTab = searchParams.get('tab');
   const tab: Tab = TABS.includes(rawTab as Tab) ? (rawTab as Tab) : 'pages';

   const rawSort = searchParams.get('sort');
   const sort: SortType = rawSort === 'desc' ? 'desc' : 'asc';

   const utils = trpc.useUtils();

   const rawStatus = searchParams.get('status') as StatusType | null;
   const status: StatusType =
      rawStatus && VALID_STATUSES.includes(rawStatus) ? rawStatus : 'all-pages';

   const page = Math.max(Number(searchParams.get('page')) || 1, 1);
   const search = searchParams.get('search') ?? '';
   const [inputValue, setInputValue] = useState(search);

   // Debounce writes to URL
   useEffect(() => {
      if (inputValue === search) return;

      const t = setTimeout(() => {
         setSearchParams(
            (prev) => {
               const next = new URLSearchParams(prev);
               if (inputValue) {
                  next.set('search', inputValue);
               } else {
                  next.delete('search');
               }
               next.set('page', '1');
               return next;
            },
            { replace: true },
         );
      }, 300);
      return () => clearTimeout(t);
   }, [inputValue, search]);

   const { data: document, isLoading: isLoadingDocument } =
      trpc.documents.getById.useQuery(
         { id: documentId! },
         {
            refetchInterval: (query) =>
               query.state.data?.status === 'processing' ? 2000 : false,
         },
      );

   const { data: collection } = trpc.collections.getById.useQuery(
      {
         id: document?.collectionId!,
      },
      {
         enabled: !!document?.collectionId,
      },
   );

   const { data: pagesData, isLoading: isLoadingPages } =
      trpc.pages.getByDocument.useQuery(
         {
            documentId: documentId!,
            page,
            limit: 20,
            search: search || undefined,
            status,
            sort,
         },
         {
            enabled: document?.status === 'ready',
            placeholderData: (prev) => prev,
            staleTime: 1000,
         },
      );

   const pages = pagesData?.pages ?? [];
   const totalPages = pagesData?.totalPages ?? 1;

   const canTranscribe = isContributor(user?.globalRole);
   const editor = isEditor(user?.globalRole);
   const isMyDocument = document?.uploadedBy === user?.id;
   const inCollection = !!document?.collectionId;

   const editDocument = trpc.documents.update.useMutation({
      onSuccess: () => {
         utils.documents.getById.invalidate({ id: documentId! });
         utils.documents.list.invalidate();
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

   const deleteDocument = trpc.documents.delete.useMutation({
      onSuccess: () => {
         if (document) resetViewerState(document.id);
         navigate('/documents', { replace: true });
      },
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         setDeleteError(err.message);
      },
   });

   const addToCollection = trpc.documents.update.useMutation({
      onSuccess: () => {
         utils.documents.getById.invalidate({ id: documentId! });
         utils.documents.list.invalidate({
            collectionId: document?.collectionId!,
         });
         setIsPickerOpen(false);
      },
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         setCollectionError(err.message);
      },
   });

   const handleCollectionOpen = () => {
      setSelectedCollectionId(document?.collectionId ?? null);
      setIsPickerOpen(true);
   };

   const handleDelete = () => {
      deleteDocument.mutate({ id: documentId! });
   };

   const handleAddToCollection = () => {
      addToCollection.mutate({
         id: documentId!,
         collectionId: selectedCollectionId,
      });
   };

   const handleSetStatus = (newStatus: StatusType) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newStatus === 'all-pages') {
            next.delete('status');
         } else {
            next.set('status', newStatus);
         }
         next.set('page', '1');
         return next;
      });
   };

   const handlePageChange = (newPage: number) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('page', String(newPage));
         return next;
      });
   };

   function handleTabChange(value: string) {
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (value === 'pages') next.delete('tab');
            else next.set('tab', value);
            return next;
         },
         { replace: true },
      );
   }

   const handleSetSort = (newSort: SortType) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'asc') {
            next.delete('sort');
         } else {
            next.set('sort', newSort);
         }
         next.set('page', '1');
         return next;
      });
   };

   const handleClearAll = () => {
      setInputValue('');
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            next.delete('status');
            next.delete('search');
            next.set('page', '1');
            return next;
         },
         { replace: true },
      );
   };

   const handleClosePicker = () => {
      setIsPickerOpen(false);
   };

   const hasActiveFilter = status !== 'all-pages' || !!search;

   const [animateIn] = useState(isLoadingDocument);

   if (isLoadingDocument) return <DocumentDetailsSkeleton />;

   if (!document) return <p>Document not found</p>;

   const isReady = document.status! === 'ready';
   const showControls =
      isReady && tab === 'pages' && (!!pages.length || hasActiveFilter);

   return (
      <div
         className={`max-w-full mx-auto pt-3 pb-12 px-20 tablet:px-4 mb-6 ${animateIn ? 'page-enter' : ''}`}
      >
         {collection && isReady && (
            <div className="mt-2">
               <Breadcrumb>
                  <BreadcrumbList>
                     {' '}
                     <BreadcrumbItem>
                        <BreadcrumbLink
                           render={
                              <Link
                                 to={`${window.location.origin}/collections/${document?.collectionId}`}
                              >
                                 {collection?.title.length > 50
                                    ? `${collection?.title.slice(0, 50)}...`
                                    : collection?.title}
                              </Link>
                           }
                        />
                     </BreadcrumbItem>
                     <BreadcrumbSeparator />
                     <BreadcrumbItem>
                        <BreadcrumbPage>
                           {' '}
                           {document?.title.length > 50
                              ? `${document?.title.slice(0, 50)}...`
                              : document?.title}
                        </BreadcrumbPage>
                     </BreadcrumbItem>
                  </BreadcrumbList>
               </Breadcrumb>
            </div>
         )}

         {isReady && (
            <h1 className="text-2xl font-semibold py-2">{document.title}</h1>
         )}

         {document.status === 'processing' && (
            <div className="flex items-center gap-3 text-muted-foreground py-12 justify-center">
               <Loader2 className="animate-spin w-5 h-5" />
               <p>Processing PDF, this may take a moment...</p>
            </div>
         )}

         {document.status === 'failed' && (
            <p className="text-error text-center py-12">
               Failed to process this document. Please try uploading again.
            </p>
         )}

         <div>
            {document.id && isReady && (
               <DocumentTabs
                  isReady={isReady}
                  pages={pages}
                  tab={tab}
                  search={search}
                  status={status}
                  isLoadingPages={isLoadingPages}
                  documentId={documentId}
                  onTabChange={handleTabChange}
                  totalPages={totalPages}
                  isMyDocument={isMyDocument}
                  document={document}
                  onPageChange={handlePageChange}
                  currentPage={page}
                  onAddPages={() => setIsAddPagesOpen(true)}
                  onClearAll={handleClearAll}
                  inputValue={inputValue}
                  setInputValue={setInputValue}
               >
                  <div className="flex items-center justify-center gap-3">
                     {showControls && (
                        <div className="flex items-center justify-center gap-3">
                           <div className="contents phone:hidden">
                              <SearchBar
                                 placeholder="Search pages..."
                                 value={inputValue}
                                 onChange={setInputValue}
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
                              <TranscriptionFilter
                                 onSetStatus={handleSetStatus}
                                 status={status}
                              />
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
                                          className="justify-between min-w-33"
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
                        show={
                           canTranscribe && isReady && (isMyDocument || editor)
                        }
                        onEdit={() => setIsEditOpen(true)}
                        onDelete={() => setIsDeleteOpen(true)}
                        onAddPages={() => setIsAddPagesOpen(true)}
                        onSaveToCollection={handleCollectionOpen}
                        inCollection={inCollection}
                     />
                  </div>
               </DocumentTabs>
            )}
         </div>

         {isEditOpen && (
            <EditModal
               heading="Edit Document"
               initialTitle={document.title}
               initialDescription={document.description ?? ''}
               isPending={editDocument.isPending}
               serverError={serverError}
               hasDescription={true}
               onEdit={(values, categoryId) =>
                  editDocument.mutate({
                     id: documentId!,
                     ...values,
                     categoryId,
                  })
               }
               onClose={() => {
                  setIsEditOpen(false);
                  setServerError('');
               }}
               hasCategory
               initialCategoryId={document.categoryId}
            />
         )}

         {isAddPagesOpen && (
            <AddPagesModal
               documentId={documentId!}
               onSuccess={() =>
                  utils.pages.getByDocument.invalidate({
                     documentId: documentId!,
                  })
               }
               onClose={() => setIsAddPagesOpen(false)}
            />
         )}

         {isDeleteOpen && (
            <DeleteModal
               heading="Delete Document"
               description="Are you sure you want to delete this document? This action cannot be undone."
               error={deleteError}
               isPending={deleteDocument.isPending}
               onDelete={handleDelete}
               onClose={() => {
                  setIsDeleteOpen(false);
                  setDeleteError('');
               }}
            />
         )}

         {isPickerOpen && (
            <CollectionPicker
               selectedId={selectedCollectionId}
               error={collectionError}
               addToColPending={addToCollection.isPending}
               onSelect={setSelectedCollectionId}
               onSave={handleAddToCollection}
               onOpenCreateCollection={() => {
                  setIsCreateOpen(true);
                  setTimeout(handleClosePicker, 50);
               }}
               onClose={() => {
                  setIsPickerOpen(false);
                  setCollectionError('');
               }}
            />
         )}

         {isCreateOpen && (
            <CreateCollectionModal onClose={() => setIsCreateOpen(false)} />
         )}
      </div>
   );
}

export default DocumentPages;
