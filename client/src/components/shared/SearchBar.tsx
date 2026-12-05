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
      <ButtonGroup className="w-xs">
         <Input
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            value={value}
            id="search"
            data-testid="search-bar"
            className="border-border w-full bg-background"
         />
         <Label
            htmlFor="search"
            className="border border-border bg-background dark:bg-input/30 px-2 text-muted-foreground"
         >
            <SearchIcon size={20} />
         </Label>
      </ButtonGroup>
   );
}

export default SearchBar;
