import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SearchIcon } from 'lucide-react';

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
            data-testid="search-bar"
            className="border-border w-full bg-background"
         />
         <Button
            variant="outline"
            aria-label="Search"
            className="border-border bg-background"
         >
            <SearchIcon />
         </Button>
      </ButtonGroup>
   );
}

export default SearchBar;
