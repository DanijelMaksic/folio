import { trpc } from '@/lib/trpc';
import {
   Select,
   SelectContent,
   SelectItem,
   SelectTrigger,
   SelectValue,
} from '@/components/ui/select';

type Props = {
   id: string;
   value: string; // '' = none
   onChange: (id: string) => void;
};

const NONE = 'none';

export default function CategorySelect({ id, value, onChange }: Props) {
   const { data: categories = [] } = trpc.categories.list.useQuery(undefined, {
      staleTime: 60_000,
   });

   const items = [
      { value: NONE, label: 'No category' },
      ...categories.map((c) => ({ value: c.id, label: c.name })),
   ];

   return (
      <Select
         items={items}
         value={value || NONE}
         onValueChange={(v) =>
            onChange(v === NONE || v == null ? '' : String(v))
         }
      >
         <SelectTrigger id={id} className="w-full">
            <SelectValue />
         </SelectTrigger>
         <SelectContent alignItemWithTrigger={false} className="max-h-60">
            {items.map((i) => (
               <SelectItem key={i.value} value={i.value}>
                  {i.label}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}
