import { useState } from 'react';
import { Check, ChevronDown, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
   Drawer,
   DrawerContent,
   DrawerHeader,
   DrawerTitle,
   DrawerTrigger,
} from '@/components/ui/drawer';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { GUIDELINES_PAGES } from '@/components/documents/GuidelinesPages';

interface Props {
   currentPage: (typeof GUIDELINES_PAGES)[number];
   active: string;
   onSelectPage: (id: string) => void;
   onSelectSection: (id: string) => void;
}

function GuideToolbar({
   currentPage,
   active,
   onSelectPage,
   onSelectSection,
}: Props) {
   const [open, setOpen] = useState(false);
   const activeSection =
      currentPage.sections.find((s) => s.id === active) ??
      currentPage.sections[0];

   return (
      <div className="sticky top-0 z-30 hidden items-center gap-2 border-b bg-secondary/70 px-8 py-2 backdrop-blur-md phone:px-4 tablet:flex dark:bg-background/70">
         <div className="hidden tablet-sm:block">
            <Drawer open={open} onOpenChange={setOpen} swipeDirection="left">
               <DrawerTrigger
                  render={
                     <Button variant="outline">
                        <PanelLeft />
                        Instructions
                     </Button>
                  }
               />
               <DrawerContent>
                  <DrawerHeader>
                     <DrawerTitle className="pl-3 text-lg">
                        Instructions
                     </DrawerTitle>
                  </DrawerHeader>

                  <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
                     {GUIDELINES_PAGES.map((p) => (
                        <li key={p.id}>
                           <button
                              type="button"
                              aria-current={
                                 currentPage.id === p.id ? 'page' : undefined
                              }
                              onClick={() => {
                                 onSelectPage(p.id);
                                 setOpen(false);
                              }}
                              className="w-full rounded-md px-3 py-2.5 text-left text-muted-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:font-medium aria-[current=page]:text-primary"
                           >
                              {p.title}
                           </button>
                        </li>
                     ))}
                  </ul>
               </DrawerContent>
            </Drawer>
         </div>

         <DropdownMenu modal={false}>
            <DropdownMenuTrigger
               render={
                  <Button
                     variant="outline"
                     className="min-w-0 flex-1 justify-between"
                  >
                     <span className="truncate">{activeSection.title}</span>
                     <ChevronDown className="size-4 text-muted-foreground" />
                  </Button>
               }
            />
            <DropdownMenuContent className="w-(--anchor-width)">
               {currentPage.sections.map((s) => (
                  <DropdownMenuItem
                     key={s.id}
                     onClick={() => onSelectSection(s.id)}
                  >
                     {s.title}
                     {s.id === activeSection.id && (
                        <Check className="ml-auto size-4" />
                     )}
                  </DropdownMenuItem>
               ))}
            </DropdownMenuContent>
         </DropdownMenu>
      </div>
   );
}

export default GuideToolbar;
