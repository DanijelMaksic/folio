import { SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
   Drawer,
   DrawerClose,
   DrawerContent,
   DrawerFooter,
   DrawerHeader,
   DrawerTitle,
   DrawerTrigger,
} from '@/components/ui/drawer';
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from '@/components/ui/select';
import { trpc } from '@/lib/trpc';

const ALL = '__all';

type Option<T extends string = string> = { value: T; label: string };

interface Props<S extends string, T extends string> {
   status: S;
   sort: T;
   statusOptions: Option<S>[];
   sortOptions: Option<T>[];
   category?: string;
   onSetCategory?: (slug: string) => void;
   onSetStatus: (status: S) => void;
   onSetSort: (sort: T) => void;
   onClearAll: () => void;
   statusLabel?: string;
}

function SelectField<T extends string>({
   label,
   items,
   value,
   onChange,
}: {
   label: string;
   items: Option<T>[];
   value: T;
   onChange: (value: T) => void;
}) {
   return (
      <div>
         <h3 className="mb-2 text-sm font-medium text-muted-foreground">
            {label}
         </h3>
         <Select
            items={items}
            value={value}
            onValueChange={(v) => onChange(v as T)}
         >
            <SelectTrigger aria-label={label} className="w-full">
               <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
               {items.map((item) => (
                  <SelectItem
                     key={item.value}
                     value={item.value}
                     className="text-lg"
                  >
                     {item.label}
                  </SelectItem>
               ))}
            </SelectContent>
         </Select>
      </div>
   );
}

function ControlsDrawer<S extends string, T extends string>({
   category,
   status,
   sort,
   statusOptions,
   sortOptions,
   onSetCategory,
   onSetStatus,
   onSetSort,
   onClearAll,
   statusLabel = 'Status',
}: Props<S, T>) {
   const { data: categories = [] } = trpc.categories.list.useQuery(undefined, {
      staleTime: 60_000,
      enabled: !!onSetCategory,
   });

   const categoryItems = [
      { value: ALL, label: 'All categories' },
      ...categories.map((c) => ({ value: c.slug, label: c.name })),
   ];

   return (
      <Drawer showSwipeHandle>
         <DrawerTrigger
            render={
               <Button
                  variant="outline"
                  aria-label="Controls"
                  className="hidden tablet-sm:inline-flex"
               >
                  <SlidersHorizontal />
               </Button>
            }
         />
         <DrawerContent className="px-4">
            <DrawerHeader>
               <DrawerTitle className="text-[1rem]">Controls</DrawerTitle>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
               {onSetCategory && (
                  <SelectField
                     label="Category"
                     items={categoryItems}
                     value={category || ALL}
                     onChange={(v) => onSetCategory(v === ALL ? '' : v)}
                  />
               )}

               <SelectField
                  label={statusLabel}
                  items={statusOptions}
                  value={status}
                  onChange={onSetStatus}
               />

               <SelectField
                  label="Sort by"
                  items={sortOptions}
                  value={sort}
                  onChange={onSetSort}
               />
            </div>

            <span className="border-b mx-5 mb-4 mt-2"></span>

            <DrawerFooter className="pt-2 mb-2 grid grid-cols-2">
               <Button variant="outline" onClick={onClearAll}>
                  Clear all
               </Button>
               <DrawerClose render={<Button>Done</Button>} />
            </DrawerFooter>
         </DrawerContent>
      </Drawer>
   );
}

export default ControlsDrawer;
