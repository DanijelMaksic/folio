import { useSearchParams } from 'react-router-dom';
import { trpc } from '../lib/trpc';
import QueueItem from '@/pages/QueueItem';
import { ArrowUpDown, Check, ChevronDown, ClipboardCheck } from 'lucide-react';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { QueueSkeleton } from '@/components/dashboard/DashboardSkeletons';
import { useState } from 'react';

export type ItemSort = 'newest' | 'oldest';

const SORTS: ItemSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<ItemSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

export default function ReviewQueue() {
   const [searchParams, setSearchParams] = useSearchParams();

   const rawSort = searchParams.get('sort') as ItemSort | null;
   const sort: ItemSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const handleSetSort = (newSort: ItemSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const { data: queue, isLoading } = trpc.transcriptions.listQueue.useQuery(
      { sort },
      { placeholderData: (prev) => prev },
   );
   const isEmpty = !queue?.length;

   const [animateIn] = useState(isLoading);

   if (isLoading) return <QueueSkeleton />;

   return (
      <div className={`space-y-6 ${animateIn ? 'page-enter' : ''}`}>
         <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold">Review queue</h1>

            {!isEmpty && (
               <div className="flex items-center gap-2.5">
                  <ArrowUpDown className="text-stone-500" size={20} />

                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <Button
                              variant="outline"
                              className="justify-between min-w-24"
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
            )}
         </div>

         {isEmpty ? (
            <div className="flex flex-col items-center gap-1 py-10 text-center text-stone-500">
               <ClipboardCheck
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700"
               />
               <p className="font-medium">No transcriptions pending review</p>
               <p className="text-sm">New submissions will appear here</p>
            </div>
         ) : (
            <div className="flex flex-col gap-4">
               {queue!.map((item) => (
                  <QueueItem key={item.id} item={item} />
               ))}
            </div>
         )}
      </div>
   );
}
