import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

function ThemeToggle() {
   const { theme, toggle } = useTheme();
   const label =
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

   return (
      <Button
         size="icon"
         onClick={toggle}
         aria-label={label}
         title={label}
         className="text-muted-foreground bg-transparent! hover:bg-stone-200! dark:hover:bg-stone-800! hover:text-primary border-none shadow-none"
      >
         {theme === 'dark' ? (
            <Sun className="size-4.5" />
         ) : (
            <Moon className="size-4.5" />
         )}
      </Button>
   );
}

export default ThemeToggle;
