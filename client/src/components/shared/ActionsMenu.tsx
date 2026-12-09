import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
   EllipsisVertical,
   FilePlus2,
   FileUp,
   FolderPen,
   FolderPlusCorner,
   Pencil,
   RefreshCcw,
   Trash,
} from 'lucide-react';

interface ActionsMenuProps {
   show: boolean;
   onEdit?: () => void;
   onDelete?: () => void;
   onAddPages?: () => void;
   onReplaceImage?: () => void;
   onSaveToCollection?: () => void;
   onAddDocuments?: () => void;
   inCollection?: boolean;
   testId?: string;
   isMyPage?: boolean;
   editor?: boolean;
   type?: 'default' | 'note';
}

function ActionsMenu({
   show,
   onEdit,
   onDelete,
   onAddPages,
   onReplaceImage,
   onSaveToCollection,
   onAddDocuments,
   inCollection,
   isMyPage,
   editor,
   type,
}: ActionsMenuProps) {
   if (!show) return null;

   return (
      <DropdownMenu modal={false}>
         <DropdownMenuTrigger
            render={
               <Button
                  variant="outline"
                  data-testid="actions-dropdown-btn"
                  className={`${type === 'note' ? 'border-none shadow-none bg-background hover:bg-secondary dark:bg-input/1' : ''}`}
               >
                  <EllipsisVertical />
               </Button>
            }
         />
         <DropdownMenuContent
            className={(isMyPage || editor) && onReplaceImage ? 'w-36' : ''}
         >
            {onAddPages && (
               <DropdownMenuItem
                  onClick={onAddPages}
                  data-testid="add-pages-btn"
               >
                  <FilePlus2 className="text-muted-foreground" />
                  Add Pages
               </DropdownMenuItem>
            )}

            {(isMyPage || editor) && onReplaceImage && (
               <DropdownMenuItem
                  onClick={onReplaceImage}
                  data-testid="replace-image-btn"
               >
                  <RefreshCcw className="text-muted-foreground" />
                  Replace Image
               </DropdownMenuItem>
            )}

            <DropdownMenuGroup>
               {onSaveToCollection && (
                  <DropdownMenuItem
                     onClick={onSaveToCollection}
                     data-testid="save-modal-btn"
                  >
                     {inCollection ? (
                        <>
                           <FolderPen className="text-muted-foreground" />
                           <span>Manage</span>
                        </>
                     ) : (
                        <>
                           <FolderPlusCorner className="text-muted-foreground" />
                           <span>Save</span>
                        </>
                     )}
                  </DropdownMenuItem>
               )}

               {onAddDocuments && (
                  <DropdownMenuItem
                     onClick={onAddDocuments}
                     data-testid="add-documents-btn"
                  >
                     <FileUp className="text-muted-foreground" />
                     Add documents
                  </DropdownMenuItem>
               )}

               {onEdit && (
                  <DropdownMenuItem
                     onClick={onEdit}
                     data-testid="edit-modal-btn"
                  >
                     <Pencil className="text-muted-foreground" />
                     Edit
                  </DropdownMenuItem>
               )}

               {onDelete && (
                  <DropdownMenuItem
                     data-testid="delete-modal-btn"
                     variant="destructive"
                     className="dark:text-red-400 dark:focus:bg-red-900! dark:focus:text-red-300 dark:*:[svg]:text-red-400!"
                     onClick={onDelete}
                  >
                     <Trash />
                     Delete
                  </DropdownMenuItem>
               )}
            </DropdownMenuGroup>
         </DropdownMenuContent>
      </DropdownMenu>
   );
}

export default ActionsMenu;
