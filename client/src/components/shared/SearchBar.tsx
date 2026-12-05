import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SearchIcon } from 'lucide-react';
import { Label } from '@/components/ui/label';

function SearchBar({
   placeholder,
   onChange,
   value,
}: {
   placeholder: string;
   onChange: (value: string) => void;
   value: string;
}) {
   return (
      <>
         <Label htmlFor="search" className="text-stone-500">
            <SearchIcon size={20} />
         </Label>

         <Input
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            value={value}
            id="search"
            data-testid="search-bar"
            className="border-border min-w-60 bg-background"
         />
      </>
   );
}

export default SearchBar;
