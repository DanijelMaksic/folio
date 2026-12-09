import { Button } from '@/components/ui/button';

interface Props {
   totalPages: number;
   page: number;
   setPage: (p: number) => void;
}

function ModalPagination({ totalPages, page, setPage }: Props) {
   return (
      <>
         {totalPages > 1 && (
            <div className="flex items-center justify-center gap-5 text-sm">
               <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                  className="hover:border-primary!"
               >
                  Previous
               </Button>
               <span className="text-muted-foreground">
                  Page {page} of {totalPages}
               </span>
               <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                  className="hover:border-primary!"
               >
                  Next
               </Button>
            </div>
         )}
      </>
   );
}

export default ModalPagination;
