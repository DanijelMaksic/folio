import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Check, ChevronDown, Filter } from 'lucide-react';
import { CollectionStatusType } from '@/pages/Collections';

interface Props {
   onSetStatus: (status: CollectionStatusType) => void;
   status: CollectionStatusType;
}

function ColTranscribedFilter({ onSetStatus, status }: Props) {
   return (
      <div className="flex items-center justify-between gap-2.5">
         <span className="pl-3">
            <Filter className="text-stone-500/80" size={20} />
         </span>

         <DropdownMenu modal={false}>
            <DropdownMenuTrigger
               render={
                  <Button
                     variant="outline"
                     className="justify-between min-w-40"
                  >
                     {status === 'all-collections' && 'All collections'}
                     {status === 'in-progress' && 'In progress'}
                     {status === 'not-started' && 'Not started'}
                     {status === 'completed' && 'Completed'}
                     <ChevronDown className="size-4 text-muted-foreground" />
                  </Button>
               }
            />
            <DropdownMenuContent>
               <DropdownMenuGroup>
                  <DropdownMenuItem
                     onClick={() => onSetStatus('all-collections')}
                  >
                     All collections{' '}
                     {status === 'all-collections' && (
                        <Check className="ml-auto size-4" />
                     )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSetStatus('in-progress')}>
                     In progress
                     {status === 'in-progress' && (
                        <Check className="ml-auto size-4" />
                     )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSetStatus('not-started')}>
                     Not started
                     {status === 'not-started' && (
                        <Check className="ml-auto size-4" />
                     )}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onSetStatus('completed')}>
                     Completed
                     {status === 'completed' && (
                        <Check className="ml-auto size-4" />
                     )}
                  </DropdownMenuItem>
               </DropdownMenuGroup>
            </DropdownMenuContent>
         </DropdownMenu>
      </div>
   );
}

export default ColTranscribedFilter;
