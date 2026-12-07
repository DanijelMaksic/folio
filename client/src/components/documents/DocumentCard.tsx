import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';
import { trpc } from '@/lib/trpc';
import { Document } from '@shared';
import { Check, Files, FileX } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DocumentCard({ document }: { document: Document }) {
   const { id, title, uploaderName, coverImageUrl, pageCount, categoryName } =
      document;

   const { data: stats } = trpc.documents.getStats.useQuery({
      id: document.id,
   });

   const { detail } = useCloudinaryUrl();

   const percentComplete = stats?.percent;
   const isComplete = percentComplete === 100;

   return (
      <Link
         to={`/documents/${id}`}
         data-testid="document-card"
         className="relative flex flex-col justify-between h-90 rounded-xl px-5 py-9 group transition duration-300 overflow-hidden border-3 border-transparent hover:border-primary"
      >
         <span className="absolute inset-0 m-0 bg-linear-to-t from-stone-800 group-hover:from-stone-900 z-10 pointer-events-none transition duration-300 group-hover:saturate-120" />
         {coverImageUrl ? (
            <img
               src={detail(coverImageUrl, 450)}
               alt=""
               className="absolute inset-0 h-full w-full object-cover"
            />
         ) : (
            <div className="absolute inset-0 bg-stone-300 dark:bg-stone-900 flex flex-col">
               {' '}
               <div className="flex flex-col items-center self-start ml-5 mt-3">
                  <Files
                     size={70}
                     strokeWidth={1.2}
                     className="text-stone-400 dark:text-stone-700"
                  />
                  <span className="font-bold text-sm uppercase text-stone-500/70 dark:text-stone-600">
                     No pages
                  </span>
               </div>
            </div>
         )}
         <span />

         <div className="z-20 space-y-0.5">
            <div className="space-x-1 text-sm text-stone-300/70">
               <span>{uploaderName ?? 'Deleted user'}</span>
               <span>•</span>
               <span className="space-x-2 text-sm text-stone-300/70">
                  {pageCount} {Number(pageCount) === 1 ? 'Page' : 'Pages'}
               </span>
               {categoryName && (
                  <>
                     <span>•</span>
                     <span>{categoryName}</span>
                  </>
               )}
            </div>

            <h2
               className="text-stone-50 text-xl font-medium font-title leading-9.5 2xl:leading-9 lg:leading-7 md:leading-10 mb-1"
               style={{ textShadow: '2px 2px 12px rgba(0, 0, 0, 1)' }}
            >
               {title.length > 40 ? `${title.slice(0, 40)}...` : title}
            </h2>
         </div>

         {!isComplete ? (
            <div
               role="progressbar"
               aria-valuenow={percentComplete}
               aria-valuemin={0}
               aria-valuemax={100}
               className="absolute bottom-0 left-0 backdrop-blur-xs right-0 h-7 w-full overflow-hidden bg-stone-950/40 dark:bg-stone-950/50 z-10"
            >
               {percentComplete === 0 ? (
                  <p className="absolute bottom-0 left-0 right-0 py-1.5 uppercase text-stone-400 font-semibold tracking-widest text-xs ml-5">
                     Not started
                  </p>
               ) : (
                  <p className="absolute bottom-0 left-0 right-0 py-1.5 uppercase text-teal-300 font-semibold tracking-widest text-xs ml-5">
                     {percentComplete}% Complete
                  </p>
               )}

               <div
                  className="h-full dark:bg-primary/40 bg-primary transition-all"
                  style={{ width: `${percentComplete}%` }}
               />
            </div>
         ) : (
            <div
               className={`absolute bottom-0 left-0 backdrop-blur-xs right-0 dark:bg-primary/40 bg-primary z-10 ${isComplete ? 'py-1.5' : 'py-3'} flex items-center justify-between gap-2`}
            >
               <div className="flex items-center gap-2 uppercase text-teal-300 font-semibold tracking-widest text-xs ml-5">
                  <Check size={16} />
                  Completed
               </div>
            </div>
         )}
      </Link>
   );
}
