const block = 'rounded-md bg-muted-foreground/15';

export function DocumentGridSkeleton({
   count = 8,
   className = 'grid-cols-4 gap-3',
   cardHeight = 'h-86',
}: {
   count?: number;
   className?: string;
   cardHeight?: string;
}) {
   return (
      <div role="status" className={`page-enter grid ${className}`}>
         <span className="sr-only">Loading documents</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className={`relative overflow-hidden rounded-xl bg-muted-foreground/15 motion-safe:animate-pulse ${cardHeight}`}
            >
               <div className="absolute inset-x-0 bottom-7 space-y-3 px-5 pb-4">
                  <div className={`${block} h-3 w-1/2`} />
                  <div className={`${block} h-5 w-4/5`} />
               </div>
               <div className="absolute inset-x-0 bottom-0 h-7 bg-muted-foreground/20" />
            </div>
         ))}
      </div>
   );
}

export function UserPageSkeleton() {
   return (
      <div className="page-enter mx-auto mb-12 max-w-4xl p-6">
         <div aria-hidden="true" className="motion-safe:animate-pulse">
            <div className="mb-8 flex items-center gap-5">
               <div className={`${block} size-24 rounded-full`} />
               <div className="space-y-2">
                  <div className={`${block} h-7 w-48`} />
                  <div className={`${block} h-4 w-28`} />
                  <div className={`${block} h-4 w-72`} />
               </div>
            </div>
            <div className={`${block} h-9 w-full max-w-lg`} />
         </div>

         <div className="mt-4">
            <DocumentGridSkeleton
               className="grid-cols-4 gap-4"
               cardHeight="h-70"
            />
         </div>
      </div>
   );
}

export function TextListSkeleton({ count = 3 }: { count?: number }) {
   return (
      <div role="status" className="page-enter flex flex-col gap-3">
         <span className="sr-only">Loading</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="space-y-3 rounded-md border bg-muted px-6 py-4 motion-safe:animate-pulse"
            >
               <div className={`${block} h-4 w-1/2`} />
               <div className={`${block} h-4 w-full`} />
               <div className={`${block} h-4 w-2/3`} />
            </div>
         ))}
      </div>
   );
}

const PILL_WIDTHS = [
   'w-20',
   'w-28',
   'w-16',
   'w-24',
   'w-32',
   'w-20',
   'w-24',
   'w-16',
   'w-28',
   'w-20',
];

export function CategorySidebarSkeleton() {
   return (
      <aside
         role="status"
         className="lg:sticky lg:top-24 lg:self-start page-enter"
      >
         <span className="sr-only">Loading categories</span>
         <div
            aria-hidden="true"
            className="flex flex-wrap gap-x-2 gap-y-4 motion-safe:animate-pulse"
         >
            {PILL_WIDTHS.map((width, i) => (
               <div
                  key={i}
                  className={`h-7 rounded-full bg-muted-foreground/15 ${width}`}
               />
            ))}
         </div>
      </aside>
   );
}

const layouts = {
   left: 'flex-row',
   right: 'flex-row-reverse',
   top: 'flex-col',
   bottom: 'flex-col-reverse',
};

export function PageDetailsSkeleton({
   focusMode,
   imagePosition,
}: {
   focusMode: boolean;
   imagePosition: keyof typeof layouts;
}) {
   return (
      <div
         role="status"
         className={
            focusMode
               ? 'flex h-full flex-col px-6 pt-3 pb-4 page-enter'
               : 'mb-3 max-w-full px-20 py-3 page-enter'
         }
      >
         <span className="sr-only">Loading page</span>

         <div
            aria-hidden="true"
            className="flex min-h-0 flex-1 flex-col motion-safe:animate-pulse"
         >
            {!focusMode && (
               <>
                  <div className={`${block} mt-2 h-4 w-72`} />
                  <div className={`${block} my-3 h-7 w-56`} />
               </>
            )}

            <div className="mb-3 flex justify-between gap-3">
               <div className={`${block} h-9 w-96`} />
               <div className="flex gap-3">
                  <div className={`${block} h-9 w-50`} />
                  <div className={`${block} h-9 w-28`} />
                  <div className={`${block} h-9 w-40`} />
               </div>
            </div>

            <div
               className={`flex gap-4 ${layouts[imagePosition]} ${focusMode ? 'min-h-0 flex-1' : 'h-[70vh]'}`}
            >
               <div className={`${block} min-h-0 flex-1`} />

               <div className="min-h-0 flex-1 space-y-3 rounded-md border bg-card p-4">
                  {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'].map(
                     (width, i) => (
                        <div key={i} className={`${block} h-4 ${width}`} />
                     ),
                  )}
               </div>
            </div>
         </div>
      </div>
   );
}

export function PageGridSkeleton({ count = 10 }: { count?: number }) {
   return (
      <div role="status" className="grid grid-cols-5 gap-3 page-enter">
         <span className="sr-only">Loading pages</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted-foreground/15 motion-safe:animate-pulse"
            >
               <div className="absolute inset-x-0 bottom-0 flex h-8 items-center bg-muted-foreground/20 px-2">
                  <div className={`${block} h-3 w-2/3`} />
               </div>
            </div>
         ))}
      </div>
   );
}

export function DocumentDetailsSkeleton() {
   return (
      <div className="mb-6 max-w-full px-20 pt-3 pb-12 page-enter">
         <div aria-hidden="true" className="motion-safe:animate-pulse">
            <div className={`${block} my-3 h-7 w-72`} />

            <div className="mb-4 flex justify-between gap-3">
               <div className={`${block} h-9 w-64`} />
               <div className="flex gap-3">
                  <div className={`${block} h-9 w-60`} />
                  <div className={`${block} h-9 w-36`} />
                  <div className={`${block} h-9 w-40`} />
               </div>
            </div>
         </div>

         <PageGridSkeleton />
      </div>
   );
}

export function CollectionListSkeleton({ count = 3 }: { count?: number }) {
   return (
      <div role="status" className="grid grid-cols-1 gap-4 page-enter">
         <span className="sr-only">Loading collections</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="flex h-90 overflow-hidden rounded-xl bg-background shadow-md motion-safe:animate-pulse dark:bg-muted"
            >
               <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="space-y-4 px-8 py-5">
                     <div className={`${block} h-4 w-64 max-w-full`} />
                     <div className={`${block} h-8 w-1/2`} />
                     <div className="space-y-2 pt-2">
                        <div className={`${block} h-4 w-full`} />
                        <div className={`${block} h-4 w-11/12`} />
                        <div className={`${block} h-4 w-2/3`} />
                     </div>
                  </div>
                  <div className="h-11 w-full bg-muted-foreground/15" />
               </div>

               <div className="w-74 shrink-0 bg-muted-foreground/15" />
            </div>
         ))}
      </div>
   );
}

export function CollectionDetailsSkeleton() {
   return (
      <div className="mb-6 mt-2 max-w-full px-20 pt-3 pb-12 page-enter">
         <div aria-hidden="true" className="motion-safe:animate-pulse">
            <div className={`${block} h-7 w-72`} />

            <div className="my-4 flex justify-between gap-3">
               <div className={`${block} h-9 w-72`} />
               <div className={`${block} h-9 w-40`} />
            </div>
         </div>

         <DocumentGridSkeleton count={10} className="grid-cols-5 gap-4" />
      </div>
   );
}

export function FeaturedCollectionSkeleton() {
   return (
      <div role="status" className="page-enter">
         <span className="sr-only">Loading featured collections</span>

         <div aria-hidden="true" className="motion-safe:animate-pulse">
            <div className="mt-8 grid h-106 grid-cols-[minmax(0,1fr)_minmax(0,2fr)] overflow-hidden rounded-lg bg-card shadow-sm">
               <div className="bg-muted-foreground/15" />
               <div className="flex flex-col justify-between px-8 py-9">
                  <div className="space-y-4">
                     <div className={`${block} h-4 w-64 max-w-full`} />
                     <div className={`${block} h-7 w-1/2`} />
                     <div className="space-y-2 pt-2">
                        <div className={`${block} h-4 w-full`} />
                        <div className={`${block} h-4 w-11/12`} />
                        <div className={`${block} h-4 w-full`} />
                        <div className={`${block} h-4 w-2/3`} />
                     </div>
                  </div>
                  <div className={`${block} h-12 w-40`} />
               </div>
            </div>

            <div className="mt-4 flex justify-end gap-3">
               <div className={`${block} size-9`} />
               <div className={`${block} size-9`} />
            </div>
         </div>
      </div>
   );
}

export function VersionsSkeleton({ count = 2 }: { count?: number }) {
   return (
      <div role="status" className="page-enter space-y-3">
         <span className="sr-only">Loading versions</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="space-y-3 rounded-md border bg-background/50 p-4 motion-safe:animate-pulse dark:border-none"
            >
               <div className={`${block} h-4 w-2/3`} />
               <div className="space-y-2 pt-1">
                  <div className={`${block} h-4 w-full`} />
                  <div className={`${block} h-4 w-11/12`} />
                  <div className={`${block} h-4 w-3/4`} />
               </div>
            </div>
         ))}
      </div>
   );
}

export function DocumentPickerSkeleton({ count = 8 }: { count?: number }) {
   return (
      <div
         role="status"
         className="page-enter grid max-h-90 grid-cols-4 gap-3 overflow-hidden pr-1"
      >
         <span className="sr-only">Loading documents</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="h-54 overflow-hidden rounded-lg border motion-safe:animate-pulse"
            >
               <div className="aspect-10/12 bg-muted-foreground/15" />
               <div className="space-y-2 p-2">
                  <div className={`${block} h-3.5 w-4/5`} />
                  <div className={`${block} h-3 w-1/3`} />
               </div>
            </div>
         ))}
      </div>
   );
}

export function CollectionPickerSkeleton({ count = 2 }: { count?: number }) {
   return (
      <div
         role="status"
         className="page-enter max-h-100 space-y-4 overflow-hidden pr-1"
      >
         <span className="sr-only">Loading collections</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="grid h-50 grid-cols-[2.5fr_1fr] overflow-hidden rounded-xl bg-secondary motion-safe:animate-pulse dark:bg-background/50"
            >
               <div className="space-y-3 px-8 py-5">
                  <div className={`${block} h-4 w-24`} />
                  <div className={`${block} h-7 w-3/4`} />
                  <div className="space-y-2 pt-1">
                     <div className={`${block} h-4 w-full`} />
                     <div className={`${block} h-4 w-11/12`} />
                     <div className={`${block} h-4 w-2/3`} />
                  </div>
               </div>
               <div className="bg-muted-foreground/15" />
            </div>
         ))}
      </div>
   );
}

export function ReviewPageSkeleton() {
   return (
      <div
         role="status"
         className="page-enter mx-auto mb-12.5 max-w-full px-20 py-6"
      >
         <span className="sr-only">Loading submission</span>

         <div
            aria-hidden="true"
            className="space-y-3 motion-safe:animate-pulse"
         >
            <div className={`${block} h-5 w-72`} />

            <div className="flex items-center justify-between gap-3">
               <div className={`${block} h-8 w-56`} />
               <div className={`${block} h-4 w-40`} />
            </div>

            <div className="grid grid-cols-2 items-start gap-4">
               <div className={`${block} h-[70vh]`} />

               <div className="flex h-[70vh] flex-col gap-3 rounded-md border bg-card p-4">
                  {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'].map(
                     (width, i) => (
                        <div key={i} className={`${block} h-4 ${width}`} />
                     ),
                  )}

                  <div className="mt-auto flex justify-end gap-2">
                     <div className={`${block} h-9 w-24`} />
                     <div className={`${block} h-9 w-24`} />
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}

export function ActivityListSkeleton({ count = 6 }: { count?: number }) {
   return (
      <div role="status" className="page-enter">
         <span className="sr-only">Loading activity</span>
         <div aria-hidden="true" className="motion-safe:animate-pulse">
            {Array.from({ length: count }, (_, i) => (
               <div key={i} className="flex justify-between gap-4 py-3">
                  <div className="flex-1 space-y-2">
                     <div className={`${block} h-4 w-2/3`} />
                     <div className={`${block} h-3 w-1/3`} />
                  </div>
                  <div className={`${block} h-3 w-16`} />
               </div>
            ))}
         </div>
      </div>
   );
}

export function StatsSkeleton() {
   return (
      <div className="page-enter grid grid-cols-[1fr_0fr_1fr] gap-10">
         <div
            aria-hidden="true"
            className="space-y-8 motion-safe:animate-pulse"
         >
            <div className="space-y-2">
               <div className="flex justify-between">
                  <div className={`${block} h-7 w-52`} />
                  <div className={`${block} h-7 w-10`} />
               </div>
               <div className={`${block} h-3 w-full rounded-full`} />
               <div className={`${block} h-5 w-72`} />
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
               {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className={`${block} h-22 rounded-lg`} />
               ))}
            </div>
         </div>

         <span className="border-l" />

         <div className="min-w-0 space-y-2">
            <div className={`${block} h-7 w-40 motion-safe:animate-pulse`} />
            <ActivityListSkeleton />
         </div>
      </div>
   );
}

export function NotesSkeleton({ count = 3 }: { count?: number }) {
   return (
      <div role="status" className="page-enter flex flex-col gap-5">
         <span className="sr-only">Loading notes</span>
         {Array.from({ length: count }, (_, i) => (
            <div
               key={i}
               aria-hidden="true"
               className="flex gap-3 motion-safe:animate-pulse"
            >
               <div className={`${block} size-12 shrink-0 rounded-full`} />
               <div className="flex-1 space-y-3 rounded-md border bg-background px-6 pt-3 pb-6 dark:border-input/0 dark:bg-input/30">
                  <div className={`${block} h-4 w-48`} />
                  <div className={`${block} h-4 w-full`} />
                  <div className={`${block} h-4 w-2/3`} />
               </div>
            </div>
         ))}
      </div>
   );
}
