import { Link } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { DocumentGridSkeleton } from '@/components/shared/Skeletons';

function DocumentsNeedingHelp() {
   const { data, isLoading } = trpc.documents.list.useQuery({
      status: 'in-progress',
      sort: 'most-completed',
      page: 1,
   });

   const documents = data?.documents.slice(0, 4) ?? [];

   if (!isLoading && documents.length === 0) return null;

   return (
      <section
         aria-labelledby="needs-help"
         className="w-full py-16 tablet:px-4 bg-background dark:bg-muted/50 shadow-md"
      >
         <div className="max-w-5xl mx-auto">
            <div className="flex phone:flex-col items-center justify-between gap-4">
               <h2
                  id="needs-help"
                  className="font-serif text-3xl font-semibold"
               >
                  Documents needing help with transcribing
               </h2>
               <Link
                  to="/documents?status=in-progress&sort=most-completed"
                  className="font-semibold text-primary border border-primary rounded-md px-4 py-3 w-fit phone:hidden hover:bg-primary hover:text-primary-foreground transition"
               >
                  View all documents
               </Link>
            </div>

            {isLoading ? (
               <DocumentGridSkeleton
                  count={4}
                  className="mt-8 grid-cols-4 gap-6"
               />
            ) : (
               <>
                  <ul className="mt-4 grid grid-cols-4 tablet-sm:grid-cols-3 phone-lg:grid-cols-2 gap-6 phone:gap-2">
                     {documents.map((document) => (
                        <li key={document.id}>
                           <DocumentCard document={document} />
                        </li>
                     ))}
                  </ul>
                  <Link
                     to="/documents?status=in-progress&sort=most-completed"
                     className="font-semibold hidden phone:block text-primary border border-primary rounded-md px-4 py-3 w-fit hover:bg-primary hover:text-primary-foreground transition justify-self-center mt-6"
                  >
                     View all documents
                  </Link>
               </>
            )}
         </div>
      </section>
   );
}

export default DocumentsNeedingHelp;
