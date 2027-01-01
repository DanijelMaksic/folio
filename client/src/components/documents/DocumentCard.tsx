import { AppRouter } from '@server/trpc/router';
import { Check, Files } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { inferRouterOutputs } from '@trpc/server';
import { useCloudinaryUrl } from '@/hooks/useCloudinaryUrl';

type DocumentItem =
   inferRouterOutputs<AppRouter>['documents']['list']['documents'][number];

export function DocumentCard({
   document,
   type,
}: {
   document: DocumentItem;
   type?: string;
}) {
   const {
      id,
      title,
      uploaderName,
      coverImageUrl,
      pageCount,
      categoryName,
      approvedCount,
      needsReviewCount,
   } = document;

   const pages = pageCount;
   const approved = approvedCount;
   const needsReview = needsReviewCount;

   const { detail } = useCloudinaryUrl();

   const percentComplete = pages > 0 ? Math.round((approved / pages) * 100) : 0;
   const reviewPercent =
      pages > 0 ? Math.round((needsReview / pages) * 100) : 0;
   const summary = `${approved} of ${pages} pages completed${needsReview > 0 ? `, ${needsReview} awaiting review` : ''}`;
   const isComplete = pages > 0 && approved === pages;

   return (
      <Link
         to={`/documents/${id}`}
         data-testid="document-card"
         className={`relative flex flex-col justify-between ${type === 'user-page' ? 'h-70 px-4 py-7.5 phone:py-6 phone:h-56' : 'h-86 tablet-sm:h-77 phone-lg:h-66 phone:h-56 px-5 py-9 tablet-sm:px-3 tablet-sm:py-7'} rounded-xl group transition duration-300 overflow-hidden border-3 border-transparent hover:border-primary`}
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
                     size={type === 'user-page' ? 50 : 70}
                     strokeWidth={1.2}
                     className="text-stone-400 dark:text-stone-700"
                  />
                  <span
                     className={`font-bold uppercase text-stone-500/70 dark:text-stone-600 ${type === 'user-page' ? 'text-xs' : 'text-sm'}`}
                  >
                     No pages
                  </span>
               </div>
            </div>
         )}
         <span />

         <div className="z-20 space-y-0.5 tablet-sm:-space-y-1.75">
            <div
               className={`space-x-1 text-stone-300/70 phone:text-stone-300/90 ${type === 'user-page' ? 'text-xs' : 'text-sm phone-lg:text-xs'}`}
            >
               <span>{uploaderName ?? 'Deleted user'}</span>
               <span>•</span>
               <span
                  className={`space-x-2 text-stone-300/70 ${type === 'user-page' ? 'text-xs' : 'text-sm'}`}
               >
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
               className={`text-stone-50 ${type === 'user-page' ? 'text-lg leading-9.5 laptop:leading-9 tablet:leading-5.5 tablet-sm:leading-10' : 'text-xl phone-lg:text-lg leading-9.5 laptop:leading-9 tablet:leading-6.5 tablet-sm:leading-10'} font-medium font-title mb-1`}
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
               aria-valuetext={summary}
               title={summary}
               className={`absolute bottom-0 left-0 right-0 z-10 w-full overflow-hidden backdrop-blur-lg bg-stone-950/40 dark:bg-stone-950/50 ${type === 'user-page' ? 'h-6' : 'h-7'}`}
            >
               <p
                  className={`absolute bottom-0 left-0 right-0 font-semibold uppercase tracking-widest ${
                     percentComplete === 0 && needsReview === 0
                        ? 'text-stone-400'
                        : 'text-teal-300'
                  } ${type === 'user-page' ? 'ml-4 py-1 text-[0.68rem]' : 'ml-5 tablet-sm:ml-3 py-1.5 text-xs'}`}
               >
                  {percentComplete > 0
                     ? `${percentComplete}% Complete`
                     : needsReview > 0
                       ? 'In review'
                       : 'Not started'}
               </p>

               <div className="flex h-full">
                  <div
                     className="h-full bg-primary dark:bg-primary/40 transition-all"
                     style={{ width: `${percentComplete}%` }}
                  />
                  {reviewPercent > 0 && (
                     <div
                        className="h-full bg-status-submitted/60 transition-all"
                        style={{ width: `${reviewPercent}%` }}
                     />
                  )}
               </div>
            </div>
         ) : (
            <div
               className={`absolute bottom-0 left-0 backdrop-blur-xs right-0 dark:bg-primary/40 bg-primary z-10 ${isComplete ? 'py-1.5' : 'py-3'} ${type === 'user-page' ? ' h-6' : ' h-7'} flex items-center justify-between gap-2`}
            >
               <div
                  className={`flex items-center gap-2 uppercase text-teal-300 font-semibold tracking-widest ${type === 'user-page' ? 'ml-4 text-[0.68rem]' : 'ml-5 text-xs'}`}
               >
                  <Check size={16} />
                  Completed
               </div>
            </div>
         )}
      </Link>
   );
}
