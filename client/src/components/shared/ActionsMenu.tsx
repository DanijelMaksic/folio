import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { EllipsisVertical } from 'lucide-react';

interface ActionsMenuProps {
   show: boolean;
   onEdit?: () => void;
   onDelete?: () => void;
   onAddPages?: () => void;
   onReplaceImage?: () => void;
   onSaveToCollection?: () => void;
   inCollection?: boolean;
   testId?: string;
   isMyPage?: boolean;
   editor?: boolean;
}

function ActionsMenu({
   show,
   onEdit,
   onDelete,
   onAddPages,
   onReplaceImage,
   onSaveToCollection,
   inCollection,
   isMyPage,
   editor,
}: ActionsMenuProps) {
   if (!show) return null;

   return (
      <DropdownMenu modal={false}>
         <DropdownMenuTrigger
            render={
               <Button
                  variant="outline"
                  data-testid="actions-dropdown-btn"
                  className="border-border"
               >
                  <EllipsisVertical />
               </Button>
            }
         />
         <DropdownMenuContent>
            {onAddPages && (
               <DropdownMenuItem
                  onClick={onAddPages}
                  data-testid="add-pages-btn"
               >
                  Add Pages
               </DropdownMenuItem>
            )}

            {(isMyPage || editor) && onReplaceImage && (
               <DropdownMenuItem
                  onClick={onReplaceImage}
                  data-testid="replace-image-btn"
               >
                  Replace Image
               </DropdownMenuItem>
            )}

            <DropdownMenuGroup>
               {onSaveToCollection && (
                  <DropdownMenuItem
                     onClick={onSaveToCollection}
                     data-testid="save-modal-btn"
                  >
                     {inCollection ? 'Manage' : 'Save'}
                  </DropdownMenuItem>
               )}

               {onEdit && (
                  <DropdownMenuItem
                     onClick={onEdit}
                     data-testid="edit-modal-btn"
                  >
                     Edit
                  </DropdownMenuItem>
               )}

               {onDelete && (
                  <DropdownMenuItem
                     className="text-red-600 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-400"
                     data-testid="delete-modal-btn"
                     onClick={onDelete}
                  >
                     Delete
                  </DropdownMenuItem>
               )}
            </DropdownMenuGroup>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}

export default ActionsMenu;
