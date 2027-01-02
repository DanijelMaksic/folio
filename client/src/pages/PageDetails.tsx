import {
   useNavigate,
   useParams,
   useSearchParams,
   Link,
} from 'react-router-dom';
import { trpc } from '../lib/trpc';
import { useSession } from '../lib/auth-client';
import { isContributor, isEditor } from '@shared';
import { useEffect, useState } from 'react';
import type { TRPCClientErrorLike } from '@trpc/client';
import { AppRouter } from '@server/trpc/router';
import DeleteModal from '@/components/shared/DeleteModal';
import EditModal from '@/components/shared/EditModal';
import ActionsMenu from '@/components/shared/ActionsMenu';
import { useViewerStore } from '@/store/useViewerStore';
import PageTabs from '@/components/documents/PageTabs';
import ReplaceImageModal from '@/components/documents/ReplaceImageModal';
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
   DropdownMenuGroup,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
   Pagination,
   PaginationContent,
   PaginationItem,
} from '@/components/ui/pagination';
import {
   Check,
   ChevronDown,
   ChevronLeft,
   ChevronRight,
   Maximize2,
   Minimize2,
   PanelBottom,
   PanelLeft,
   PanelRight,
   PanelTop,
   SlidersHorizontal,
} from 'lucide-react';
import NotesAndQuestions from '@/components/documents/NotesAndQuestions';
import { Button } from '@/components/ui/button';
import { PageDetailsSkeleton } from '@/components/shared/Skeletons';

const imageLeft = (
   <div className="flex items-center gap-2">
      <span className="relative inline-flex size-4">
         <span className="absolute left-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
         <PanelLeft className="relative size-4" />
      </span>
      Image at the left
   </div>
);

const imageRight = (
   <div className="flex items-center gap-2">
      <span className="relative inline-flex size-4">
         <span className="absolute right-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
         <PanelRight className="relative size-4" />
      </span>
      Image at the right
   </div>
);

const imageTop = (
   <div className="flex items-center gap-2">
      <span className="relative inline-flex size-4">
         <span className="absolute top-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
         <PanelTop className="relative size-4" />
      </span>
      Image at the top
   </div>
);

const imageBottom = (
   <div className="flex items-center gap-2">
      <span className="relative inline-flex size-4">
         <span className="absolute bottom-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
         <PanelBottom className="relative size-4" />
      </span>
      Image at the bottom
   </div>
);

const TABS = [
   'overview',
   'versions',
   'transcribe',
   'revision-history',
] as const;
type Tab = (typeof TABS)[number];

export const truncate = (s: string | undefined, n = 50) =>
   s && s.length > n ? `${s.slice(0, n)}...` : s;

function PageDetails() {
   const [isEditOpen, setIsEditOpen] = useState(false);
   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
   const [isReplaceImageOpen, setIsReplaceImageOpen] = useState(false);
   const [serverError, setServerError] = useState('');
   const [deleteError, setDeleteError] = useState('');
   const [searchParams, setSearchParams] = useSearchParams();

   const {
      resetViewerState,
      focusMode,
      setFocusMode,
      imagePosition,
      setImagePosition,
   } = useViewerStore();

   const { id: documentId, pageNumber } = useParams<{
      id: string;
      pageNumber: string;
   }>();

   const { data: session } = useSession();
   const user = session?.user;
   const navigate = useNavigate();
   const canTranscribe = isContributor(user?.globalRole);
   const editor = isEditor(user?.globalRole);
   const utils = trpc.useUtils();

   const raw = searchParams.get('tab');
   const tab: Tab = TABS.includes(raw as Tab) ? (raw as Tab) : 'overview';

   // Focus mode only makes sense where the image sits next to text
   const canFocus = tab === 'overview' || tab === 'transcribe';

   // Reset on leaving the page
   useEffect(() => () => setFocusMode(false), [setFocusMode]);

   // Leave focus mode if the tab changes to one that doesn't support it
   useEffect(() => {
      if (!canFocus) setFocusMode(false);
   }, [canFocus, setFocusMode]);

   useEffect(() => {
      if (!focusMode) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key === 'Escape') setFocusMode(false);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
   }, [focusMode, setFocusMode]);

   const { data: document } = trpc.documents.getById.useQuery({
      id: documentId!,
   });

   const { data: page, isLoading } = trpc.pages.getByPageNumber.useQuery({
      documentId: documentId!,
      pageNumber: Number(pageNumber),
   });

   const { data: collection } = trpc.collections.getById.useQuery(
      { id: document?.collectionId! },
      { enabled: !!document?.collectionId },
   );

   const { data: transcription } = trpc.transcriptions.getByPage.useQuery(
      { pageId: page?.id! },
      { enabled: canTranscribe && !!page?.id },
   );

   const isMyPage = document?.uploadedBy === user?.id;
   const pageCount = Number(document?.pageCount ?? 0);

   const editPage = trpc.pages.update.useMutation({
      onSuccess: () => {
         utils.pages.getByPageNumber.invalidate({
            documentId: documentId!,
            pageNumber: Number(pageNumber),
         });
         setIsEditOpen(false);
         setServerError('');
      },
      onError: (err) => {
         const issues = err.data?.zodError;
         const firstIssue = issues?.find((i) => i.path[0] === 'title');
         setServerError(firstIssue?.message ?? err.message);
      },
   });

   const deletePage = trpc.pages.delete.useMutation({
      onSuccess: () => navigate(`/documents/${documentId}`, { replace: true }),
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         resetViewerState(page?.id!);
         setDeleteError(err.message);
      },
   });

   function handleTabChange(value: string) {
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (value === 'overview') next.delete('tab');
            else next.set('tab', value);
            return next;
         },
         { replace: true },
      );
   }

   useEffect(() => {
      const onKey = (e: KeyboardEvent) => {
         const t = e.target as HTMLElement;
         const typing =
            t.tagName === 'INPUT' ||
            t.tagName === 'TEXTAREA' ||
            t.isContentEditable;

         let dir = 0;
         if (e.ctrlKey && e.altKey && e.key === 'ArrowLeft') dir = -1;
         else if (e.ctrlKey && e.altKey && e.key === 'ArrowRight') dir = 1;
         else if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (e.key === '[') dir = -1;
            else if (e.key === ']') dir = 1;
         }
         if (!dir || !page) return;

         const next = page.pageNumber + dir;
         if (next < 1 || next > pageCount) return;
         e.preventDefault();
         navigate(`/documents/${documentId}/pages/${next}`);
      };

      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
   }, [page, pageCount, documentId, navigate]);

   const [animateIn] = useState(isLoading);

   const isHistoryTab = tab === 'versions' || tab === 'revision-history';

   if (isLoading) {
      return (
         <PageDetailsSkeleton
            focusMode={focusMode}
            imagePosition={imagePosition}
         />
      );
   }

   if (!page) return <p>Page not found</p>;

   return (
      <div
         className={`
            ${animateIn ? 'page-enter' : ''}
            ${
               focusMode
                  ? 'flex h-full flex-col px-6 phone:px-3 pt-3 pb-4'
                  : 'max-w-full mx-auto py-3 px-20 tablet:px-4 mb-3'
            }`}
      >
         <div className="hidden phone-lg:block">
            <div
               className={`flex items-center justify-between ${isHistoryTab ? 'phone-lg:justify-end' : ''} gap-3 text-sm`}
            >
               {canFocus && (
                  <div className="hidden phone-lg:flex items-center justify-center gap-3 text-sm phone:mb-3">
                     <DropdownMenu modal={false}>
                        <DropdownMenuTrigger
                           render={
                              <Button
                                 variant="outline"
                                 className="justify-between min-w-0"
                              >
                                 {imagePosition === 'left' && (
                                    <div className="flex items-center gap-2">
                                       <span className="relative inline-flex size-4">
                                          <span className="absolute left-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                          <PanelLeft className="relative size-4" />
                                       </span>
                                       Left
                                    </div>
                                 )}
                                 {imagePosition === 'right' && (
                                    <div className="flex items-center gap-2">
                                       <span className="relative inline-flex size-4">
                                          <span className="absolute right-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                          <PanelRight className="relative size-4" />
                                       </span>
                                       Right
                                    </div>
                                 )}
                                 {imagePosition === 'top' && (
                                    <div className="flex items-center gap-2">
                                       <span className="relative inline-flex size-4">
                                          <span className="absolute top-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                          <PanelTop className="relative size-4" />
                                       </span>
                                       Top
                                    </div>
                                 )}
                                 {imagePosition === 'bottom' && (
                                    <div className="flex items-center gap-2">
                                       <span className="relative inline-flex size-4">
                                          <span className="absolute bottom-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                          <PanelBottom className="relative size-4" />
                                       </span>
                                       Bottom
                                    </div>
                                 )}
                                 <ChevronDown className="size-4 text-muted-foreground" />
                              </Button>
                           }
                        />

                        <DropdownMenuContent className="min-w-62">
                           <DropdownMenuGroup>
                              <DropdownMenuItem
                                 onClick={() => setImagePosition('left')}
                              >
                                 {imageLeft}

                                 {imagePosition === 'left' && (
                                    <Check className="ml-auto size-4" />
                                 )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                 onClick={() => setImagePosition('right')}
                                 className="flex items-center"
                              >
                                 {imageRight}
                                 {imagePosition === 'right' && (
                                    <Check className="ml-auto size-4" />
                                 )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                 onClick={() => setImagePosition('top')}
                                 className="flex items-center"
                              >
                                 {imageTop}
                                 {imagePosition === 'top' && (
                                    <Check className="ml-auto size-4" />
                                 )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                 onClick={() => setImagePosition('bottom')}
                                 className="flex items-center"
                              >
                                 {imageBottom}
                                 {imagePosition === 'bottom' && (
                                    <Check className="ml-auto size-4" />
                                 )}
                              </DropdownMenuItem>
                           </DropdownMenuGroup>
                        </DropdownMenuContent>
                     </DropdownMenu>

                     <Button
                        variant="outline"
                        onClick={() => setFocusMode(!focusMode)}
                        aria-label={focusMode ? 'Minimize' : 'Maximize'}
                     >
                        {focusMode ? <Minimize2 /> : <Maximize2 />}
                        <span className="tablet-sm:hidden">
                           {focusMode ? 'Minimize' : 'Maximize'}
                        </span>
                     </Button>
                  </div>
               )}

               <div className="flex items-center gap-3 phone:mb-3">
                  <Pagination className="border w-fit rounded-md border-border py-1 phone:py-1.5 px-1 dark:bg-input/30 bg-white">
                     <PaginationContent>
                        <PaginationItem className="flex items-center pr-0.5">
                           <button
                              onClick={(e) => {
                                 e.preventDefault();
                                 if (page.pageNumber > 1)
                                    navigate(
                                       `/documents/${documentId}/pages/${page.pageNumber - 1}`,
                                    );
                              }}
                              aria-disabled={page.pageNumber === 1}
                              className={
                                 page.pageNumber === 1
                                    ? 'pointer-events-none opacity-30 px-1 py-0.5'
                                    : 'hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_1%)] rounded-sm px-1 py-0.5 '
                              }
                           >
                              <ChevronLeft size={22} />
                           </button>
                        </PaginationItem>

                        <PaginationItem className="flex items-center border-l border-border pl-1.5">
                           <button
                              onClick={(e) => {
                                 e.preventDefault();
                                 if (page.pageNumber < pageCount)
                                    navigate(
                                       `/documents/${documentId}/pages/${page.pageNumber + 1}`,
                                    );
                              }}
                              aria-disabled={page.pageNumber === pageCount}
                              className={
                                 page.pageNumber === pageCount
                                    ? 'pointer-events-none opacity-30 px-1 py-0.5'
                                    : 'hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_1%)] rounded-sm px-1 py-0.5'
                              }
                           >
                              <ChevronRight size={22} />
                           </button>
                        </PaginationItem>
                     </PaginationContent>
                  </Pagination>

                  {!focusMode && (
                     <ActionsMenu
                        show={canTranscribe && (isMyPage || editor)}
                        onReplaceImage={() => setIsReplaceImageOpen(true)}
                        onEdit={() => setIsEditOpen(true)}
                        onDelete={() => setIsDeleteOpen(true)}
                        isMyPage={isMyPage}
                        editor={editor}
                     />
                  )}
               </div>
            </div>
         </div>

         {!focusMode && (
            <>
               <div className="mt-2">
                  <Breadcrumb>
                     <BreadcrumbList>
                        {collection && (
                           <>
                              <BreadcrumbItem>
                                 <BreadcrumbLink
                                    render={
                                       <Link
                                          to={`/collections/${document?.collectionId}`}
                                       >
                                          {truncate(collection.title)}
                                       </Link>
                                    }
                                 />
                              </BreadcrumbItem>
                              <BreadcrumbSeparator />
                           </>
                        )}
                        <BreadcrumbItem>
                           <BreadcrumbLink
                              render={
                                 <Link to={`/documents/${document?.id}`}>
                                    {truncate(document?.title)}
                                 </Link>
                              }
                           />
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="phone:hidden" />
                        <BreadcrumbItem className="phone:hidden">
                           <BreadcrumbPage>
                              {truncate(page.title)}
                           </BreadcrumbPage>
                        </BreadcrumbItem>
                     </BreadcrumbList>
                  </Breadcrumb>
               </div>

               <h1
                  className="text-2xl font-semibold py-2"
                  data-testid="page-title"
               >
                  {page.title}
               </h1>
            </>
         )}

         {page.id && (
            <div
               className={
                  focusMode ? 'flex min-h-0 flex-1 flex-col' : undefined
               }
            >
               <PageTabs
                  tab={tab}
                  onTabChange={handleTabChange}
                  transcription={transcription}
                  focusMode={focusMode}
                  pageTitle={page.title}
               >
                  <div className="flex items-center justify-center gap-3 text-sm phone-lg:hidden">
                     {canFocus && (
                        <div className="flex items-center justify-center gap-3 text-sm phone-lg:hidden">
                           <DropdownMenu modal={false}>
                              <DropdownMenuTrigger
                                 render={
                                    <Button
                                       variant="outline"
                                       className="justify-between min-w-50 tablet-sm:min-w-0"
                                    >
                                       {imagePosition === 'left' && (
                                          <>
                                             {' '}
                                             <span className="tablet-sm:hidden">
                                                {imageLeft}
                                             </span>{' '}
                                             <span className="hidden tablet-sm:block">
                                                <div className="flex items-center gap-2">
                                                   <span className="relative inline-flex size-4">
                                                      <span className="absolute left-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                                      <PanelLeft className="relative size-4" />
                                                   </span>
                                                </div>
                                             </span>
                                          </>
                                       )}
                                       {imagePosition === 'right' && (
                                          <>
                                             {' '}
                                             <span className="tablet-sm:hidden">
                                                {imageRight}
                                             </span>{' '}
                                             <span className="hidden tablet-sm:block">
                                                <div className="flex items-center gap-2">
                                                   <span className="relative inline-flex size-4">
                                                      <span className="absolute right-[2px] top-[2px] bottom-[2.5px] w-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                                      <PanelRight className="relative size-4" />
                                                   </span>
                                                </div>
                                             </span>
                                          </>
                                       )}
                                       {imagePosition === 'top' && (
                                          <>
                                             {' '}
                                             <span className="tablet-sm:hidden">
                                                {imageTop}
                                             </span>{' '}
                                             <span className="hidden tablet-sm:block">
                                                <div className="flex items-center gap-2">
                                                   <span className="relative inline-flex size-4">
                                                      <span className="absolute top-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                                      <PanelTop className="relative size-4" />
                                                   </span>
                                                </div>
                                             </span>
                                          </>
                                       )}
                                       {imagePosition === 'bottom' && (
                                          <>
                                             {' '}
                                             <span className="tablet-sm:hidden">
                                                {imageBottom}
                                             </span>{' '}
                                             <span className="hidden tablet-sm:block">
                                                <div className="flex items-center gap-2">
                                                   <span className="relative inline-flex size-4">
                                                      <span className="absolute bottom-[2px] left-[2.5px] right-[2.5px] h-[4px] rounded-l-[1.5px] dark:bg-white bg-stone-900" />
                                                      <PanelBottom className="relative size-4" />
                                                   </span>
                                                </div>
                                             </span>
                                          </>
                                       )}
                                       <ChevronDown className="size-4 text-muted-foreground" />
                                    </Button>
                                 }
                              />

                              <DropdownMenuContent className="tablet-sm:min-w-50">
                                 <DropdownMenuGroup>
                                    <DropdownMenuItem
                                       onClick={() => setImagePosition('left')}
                                    >
                                       {imageLeft}

                                       {imagePosition === 'left' && (
                                          <Check className="ml-auto size-4" />
                                       )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                       onClick={() => setImagePosition('right')}
                                       className="flex items-center"
                                    >
                                       {imageRight}
                                       {imagePosition === 'right' && (
                                          <Check className="ml-auto size-4" />
                                       )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                       onClick={() => setImagePosition('top')}
                                       className="flex items-center"
                                    >
                                       {imageTop}
                                       {imagePosition === 'top' && (
                                          <Check className="ml-auto size-4" />
                                       )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                       onClick={() =>
                                          setImagePosition('bottom')
                                       }
                                       className="flex items-center"
                                    >
                                       {imageBottom}
                                       {imagePosition === 'bottom' && (
                                          <Check className="ml-auto size-4" />
                                       )}
                                    </DropdownMenuItem>
                                 </DropdownMenuGroup>
                              </DropdownMenuContent>
                           </DropdownMenu>

                           <Button
                              variant="outline"
                              onClick={() => setFocusMode(!focusMode)}
                              aria-label={focusMode ? 'Minimize' : 'Maximize'}
                           >
                              {focusMode ? <Minimize2 /> : <Maximize2 />}
                              <span className="tablet-sm:hidden">
                                 {focusMode ? 'Minimize' : 'Maximize'}
                              </span>
                           </Button>
                        </div>
                     )}

                     <Pagination className="border rounded-md border-border py-1 px-1 dark:bg-input/30 bg-white">
                        <PaginationContent>
                           <PaginationItem className="flex items-center border-r border-border tablet-sm:border-none pr-1">
                              <button
                                 onClick={(e) => {
                                    e.preventDefault();
                                    if (page.pageNumber > 1)
                                       navigate(
                                          `/documents/${documentId}/pages/${page.pageNumber - 1}`,
                                       );
                                 }}
                                 aria-disabled={page.pageNumber === 1}
                                 className={
                                    page.pageNumber === 1
                                       ? 'pointer-events-none opacity-30 px-1 py-0.5'
                                       : 'hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_1%)] rounded-sm px-1 py-0.5 '
                                 }
                              >
                                 <ChevronLeft size={22} />
                              </button>
                           </PaginationItem>

                           <span className="px-2 tablet-sm:hidden">
                              Page {page.pageNumber} of {pageCount}
                           </span>

                           <PaginationItem className="flex items-center border-l border-border pl-1 tablet-sm:pl-1.5">
                              <button
                                 onClick={(e) => {
                                    e.preventDefault();
                                    if (page.pageNumber < pageCount)
                                       navigate(
                                          `/documents/${documentId}/pages/${page.pageNumber + 1}`,
                                       );
                                 }}
                                 aria-disabled={page.pageNumber === pageCount}
                                 className={
                                    page.pageNumber === pageCount
                                       ? 'pointer-events-none opacity-30 px-1 py-0.5'
                                       : 'hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_1%)] rounded-sm px-1 py-0.5'
                                 }
                              >
                                 <ChevronRight size={22} />
                              </button>
                           </PaginationItem>
                        </PaginationContent>
                     </Pagination>

                     {!focusMode && (
                        <ActionsMenu
                           show={canTranscribe && (isMyPage || editor)}
                           onReplaceImage={() => setIsReplaceImageOpen(true)}
                           onEdit={() => setIsEditOpen(true)}
                           onDelete={() => setIsDeleteOpen(true)}
                           isMyPage={isMyPage}
                           editor={editor}
                        />
                     )}
                  </div>
               </PageTabs>
            </div>
         )}

         {!focusMode && canFocus && <NotesAndQuestions pageId={page.id} />}

         {isEditOpen && (
            <EditModal
               heading="Edit Page"
               serverError={serverError}
               initialTitle={page.title}
               isPending={editPage.isPending}
               hasDescription={false}
               onEdit={(values) => editPage.mutate({ id: page.id!, ...values })}
               onClose={() => {
                  setIsEditOpen(false);
                  setServerError('');
               }}
            />
         )}

         {isDeleteOpen && (
            <DeleteModal
               heading="Delete Page"
               description="Are you sure you want to delete this page? This action cannot be undone."
               error={deleteError}
               isPending={deletePage.isPending}
               onDelete={() => deletePage.mutate({ pageId: page.id })}
               onClose={() => {
                  setIsDeleteOpen(false);
                  setDeleteError('');
               }}
            />
         )}

         {isReplaceImageOpen && (
            <ReplaceImageModal
               pageId={page.id}
               documentId={documentId!}
               pageNumber={Number(pageNumber)}
               onClose={() => setIsReplaceImageOpen(false)}
            />
         )}
      </div>
   );
}

export default PageDetails;
