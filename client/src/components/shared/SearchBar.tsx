import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';
import { Label } from '@/components/ui/label';

function SearchBar({
   placeholder,
   onChange,
   value,
   type,
}: {
   placeholder: string;
   onChange: (value: string) => void;
   value: string;
   type?: string;
}) {
   return (
      <>
         {type === 'doc-picker' ? null : (
            <Label htmlFor="search" className="text-stone-500 phone-lg:hidden">
               <SearchIcon size={20} />
            </Label>
         )}

         <Input
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            value={value}
            id="search"
            data-testid="search-bar"
            className="border-border min-w-60 bg-background phone-lg:min-w-0 phone-lg:w-full"
         />
      </>
   );
}

export default SearchBar;
