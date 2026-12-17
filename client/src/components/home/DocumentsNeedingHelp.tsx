import { Link } from 'react-router-dom';
import { trpc } from '@/lib/trpc';
import { DocumentCard } from '@/components/documents/DocumentCard';

function DocumentsNeedingHelp() {
   const { data, isLoading } = trpc.documents.list.useQuery({
      status: 'in-progress',
      sort: 'most-completed',
      page: 1,
   });

   const documents = data?.documents.slice(0, 5) ?? [];

   if (!isLoading && documents.length === 0) return null;

   return (
      <section
         aria-labelledby="needs-help"
         className="w-full py-16 bg-background dark:bg-muted"
      >
         <div className="max-w-4xl mx-auto">
            <div className="flex items-baseline justify-between gap-4">
               <h2
                  id="needs-help"
                  className="font-serif text-2xl font-semibold"
               >
                  Documents needing help with transcribing
               </h2>
               <Link
                  to="/documents?status=in-progress&sort=most-completed"
                  className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
               >
                  View all
               </Link>
            </div>

            <ul className="mt-8 grid grid-cols-3 gap-4">
               {isLoading
                  ? Array.from({ length: 5 }, (_, i) => (
                       <li
                          key={i}
                          className="aspect-3/4 animate-pulse rounded-lg bg-secondary"
                       />
                    ))
                  : documents.map((document) => (
                       <li key={document.id}>
                          <DocumentCard document={document} />
                       </li>
                    ))}
            </ul>
         </div>
      </section>
   );
}

export default DocumentsNeedingHelp;
