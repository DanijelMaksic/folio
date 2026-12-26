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

   if (documents.length === 0) return null;

   if (isLoading) return <p>Loading...</p>;

   return (
      <section
         aria-labelledby="needs-help"
         className="w-full py-16 bg-background dark:bg-muted/50 shadow-md"
      >
         <div className="max-w-5xl mx-auto">
            <div className="flex items-baseline justify-between gap-4">
               <h2
                  id="needs-help"
                  className="font-serif text-3xl font-semibold"
               >
                  Documents needing help with transcribing
               </h2>
               <Link
                  to="/documents?status=in-progress&sort=most-completed"
                  className="font-semibold text-primary border border-primary rounded-md px-4 py-3 w-fit hover:bg-primary hover:text-primary-foreground transition"
               >
                  View all documents
               </Link>
            </div>

            <ul className="mt-4 grid grid-cols-4 gap-6">
               {isLoading
                  ? Array.from({ length: 3 }, (_, i) => (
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
