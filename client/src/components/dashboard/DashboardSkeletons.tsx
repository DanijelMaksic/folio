const block = 'rounded-md bg-muted-foreground/15';
const surface =
   'rounded-lg border bg-background dark:border-none dark:bg-muted';

function Pulse({
   className = '',
   children,
}: {
   className?: string;
   children: React.ReactNode;
}) {
   return (
      <div role="status" className="page-enter">
         <span className="sr-only">Loading</span>
         <div
            aria-hidden="true"
            className={`motion-safe:animate-pulse ${className}`}
         >
            {children}
         </div>
      </div>
   );
}

function Rows({ count, avatar = false }: { count: number; avatar?: boolean }) {
   return (
      <div className={`divide-y ${surface}`}>
         {Array.from({ length: count }, (_, i) => (
            <div key={i} className="flex items-center gap-3 p-3">
               {avatar && <div className={`${block} size-10 rounded-full`} />}
               <div className={`${block} h-4 w-48`} />
               <div className={`${block} ml-auto h-8 w-32`} />
            </div>
         ))}
      </div>
   );
}

export function OverviewSkeleton() {
   return (
      <Pulse className="space-y-10">
         <div className="space-y-2">
            <div className={`${block} h-9 w-80`} />
            <div className={`${block} h-4 w-64`} />
         </div>
         <div className="grid gap-6 lg:grid-cols-2">
            <div className={`${surface} h-72`} />
            <div className={`${surface} h-72`} />
         </div>
         <div className={`${surface} h-40`} />
         <div className="grid grid-cols-5 gap-3">
            {Array.from({ length: 5 }, (_, i) => (
               <div key={i} className={`${block} h-70 rounded-xl`} />
            ))}
         </div>
      </Pulse>
   );
}

export function QueueSkeleton() {
   return (
      <Pulse className="space-y-6">
         <div className="flex items-center justify-between gap-3">
            <div className={`${block} h-8 w-44`} />
            <div className="flex items-center gap-2.5">
               <div className={`${block} size-5`} />
               <div className={`${block} h-9 w-24`} />
            </div>
         </div>

         <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }, (_, i) => (
               <div
                  key={i}
                  className="space-y-4 rounded-xl border bg-background p-4 dark:border-none dark:bg-muted"
               >
                  <div className={`${block} h-6 w-1/2`} />
                  <div className="flex items-center justify-between">
                     <div className="space-y-2">
                        <div className={`${block} h-4 w-44`} />
                        <div className={`${block} h-4 w-36`} />
                     </div>
                     <div className={`${block} h-9 w-20`} />
                  </div>
               </div>
            ))}
         </div>
      </Pulse>
   );
}

export function CategoriesSkeleton() {
   return (
      <Pulse className="space-y-8">
         <div className={`${block} h-8 w-56`} />
         <div className={`${block} h-10 w-full`} />
         <div className="space-y-4">
            <div className={`${block} h-6 w-36`} />
            <Rows count={6} />
         </div>
      </Pulse>
   );
}

export function SettingsSkeleton() {
   return (
      <Pulse className="space-y-8">
         <div className="flex items-center gap-6">
            <div className={`${block} size-24 rounded-full`} />
            <div className="space-y-2">
               <div className={`${block} h-7 w-48`} />
               <div className={`${block} h-4 w-28`} />
            </div>
         </div>
         <div className={`${block} h-20 w-full`} />
         <Rows count={3} />
      </Pulse>
   );
}

export function UserListSkeleton() {
   return (
      <Pulse className="space-y-3">
         <div className={`${block} h-6 w-56`} />
         <Rows count={4} avatar />
      </Pulse>
   );
}

export function RequestsSkeleton() {
   return (
      <Pulse className="space-y-4">
         <div className={`${block} h-6 w-48`} />
         <div className={`${surface} h-48`} />
         <div className={`${surface} h-48`} />
      </Pulse>
   );
}

export function AuditSkeleton() {
   return (
      <Pulse className="space-y-4">
         <div className="flex justify-between">
            <div className={`${block} h-6 w-36`} />
            <div className={`${block} h-9 w-60`} />
         </div>
         <Rows count={8} />
      </Pulse>
   );
}
