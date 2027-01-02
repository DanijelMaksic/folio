import { formatDate, timeAgo } from '@/lib/helpers';
import { trpc } from '@/lib/trpc';
import { useSearchParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, Check, ChevronDown, ClipboardList } from 'lucide-react';
import AppPagination from '@/components/shared/AppPagination';
import RoleChangeTypeFilter from '@/components/role-management/RoleChangeTypeFilter';
import {
   Tooltip,
   TooltipContent,
   TooltipTrigger,
} from '@/components/ui/tooltip';
import SectionHeading from '@/components/shared/SectionHeading';
import { AuditSkeleton } from '@/components/dashboard/DashboardSkeletons';
import { useState } from 'react';
import ControlsDrawer from '@/components/shared/ControlsDrawer';

type RoleChangesSort = 'newest' | 'oldest';

const SORTS: RoleChangesSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<RoleChangesSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

export type RoleChangeType = 'all' | 'promotion' | 'demotion';

const VALID_ROLES: RoleChangeType[] = ['all', 'promotion', 'demotion'];

const TYPE_OPTIONS: { value: RoleChangeType; label: string }[] = [
   { value: 'all', label: 'All' },
   { value: 'promotion', label: 'Promotion' },
   { value: 'demotion', label: 'Demotion' },
];

const SORT_OPTIONS = SORTS.map((s) => ({ value: s, label: SORT_LABELS[s] }));

function UserRef({
   id,
   username,
}: {
   id: string | null;
   username: string | null;
}) {
   if (id && username) {
      return (
         <Link
            to={`/users/${username}`}
            className="font-medium hover:underline underline-offset-4 text-primary"
         >
            {username}
         </Link>
      );
   }

   return (
      <span className="font-medium text-muted-foreground">
         {username ? `${username} (deleted)` : 'Deleted user'}
      </span>
   );
}

function AuditLogTab() {
   const [searchParams, setSearchParams] = useSearchParams();
   const PAGE_SIZE = 8;

   const rawSort = searchParams.get('sort') as RoleChangesSort | null;
   const sort: RoleChangesSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const page = Math.max(Number(searchParams.get('page')) || 1, 1);

   const rawType = searchParams.get('role') as RoleChangeType | null;
   const type: RoleChangeType =
      rawType && VALID_ROLES.includes(rawType) ? rawType : 'all';

   const { data, isLoading } = trpc.admin.listRoleChanges.useQuery(
      {
         limit: PAGE_SIZE,
         sort,
         page,
         type,
      },
      { placeholderData: (prev) => prev },
   );

   const handleSetSort = (newSort: RoleChangesSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const handlePageChange = (newPage: number) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         next.set('page', String(newPage));
         return next;
      });
   };

   const handleSetType = (newType: RoleChangeType) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newType === 'all') {
            next.delete('role');
         } else {
            next.set('role', newType);
         }
         next.set('page', '1');
         return next;
      });
   };

   const [animateIn] = useState(isLoading);

   if (isLoading) return <AuditSkeleton />;

   return (
      <div className={`${animateIn ? 'page-enter' : ''}`}>
         <div className="flex items-center justify-between gap-3 phone:mb-3">
            <SectionHeading
               title="Role changes"
               count={data?.roleChanges.length}
            ></SectionHeading>

            <ControlsDrawer
               statusLabel="Type"
               status={type}
               sort={sort}
               statusOptions={TYPE_OPTIONS}
               sortOptions={SORT_OPTIONS}
               onSetStatus={handleSetType}
               onSetSort={handleSetSort}
               onClearAll={() => handleSetType('all')}
            />

            <div className="flex items-center gap-3 tablet-sm:hidden">
               <RoleChangeTypeFilter onSetType={handleSetType} type={type} />

               <div
                  className={`flex items-center gap-2.5 ${!data?.roleChanges.length ? 'opacity-50 pointer-events-none' : ''}`}
               >
                  <span className="pl-3">
                     <ArrowUpDown className="text-stone-500" size={20} />
                  </span>

                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <Button
                              variant="outline"
                              className="justify-between min-w-26"
                           >
                              {SORT_LABELS[sort]}
                              <ChevronDown className="size-4 text-muted-foreground" />
                           </Button>
                        }
                     />
                     <DropdownMenuContent align="end">
                        {SORTS.map((s) => (
                           <DropdownMenuItem
                              key={s}
                              onClick={() => handleSetSort(s)}
                           >
                              {SORT_LABELS[s]}
                              {s === sort && (
                                 <Check className="ml-auto size-4" />
                              )}
                           </DropdownMenuItem>
                        ))}
                     </DropdownMenuContent>
                  </DropdownMenu>
               </div>
            </div>
         </div>

         {!data?.roleChanges.length ? (
            <div className="rounded-lg p-10 text-center text-stone-500 flex flex-col items-center">
               <ClipboardList
                  size={90}
                  strokeWidth={1.2}
                  className="text-stone-400 dark:text-stone-700 mb-1"
               />
               <p className="font-medium">No role changes yet</p>
               <p className="">Promotions and demotions will appear here</p>
            </div>
         ) : (
            <>
               <ul className="mt-4 phone:mt-0">
                  {data.roleChanges.map((c) => (
                     <li
                        key={c.id}
                        className="border-t py-3 last:border-b flex items-center justify-between gap-3 phone:flex-col phone:items-start phone:gap-1"
                     >
                        <p className="leading-7">
                           <UserRef id={c.actorId} username={c.actorUsername} />{' '}
                           {(c.oldRole === 'contributor' &&
                              c.newRole === 'editor') ||
                           (c.oldRole === 'editor' && c.newRole === 'admin')
                              ? 'promoted'
                              : 'demoted'}{' '}
                           <UserRef
                              id={c.targetId}
                              username={c.targetUsername}
                           />{' '}
                           from{' '}
                           <span className="border border-border rounded-full px-2.5 whitespace-nowrap">
                              {c.oldRole}
                           </span>{' '}
                           to{' '}
                           <span className="border border-border rounded-full px-2.5 whitespace-nowrap">
                              {c.newRole}
                           </span>
                           {c.source === 'request' && (
                              <span className="text-sm text-muted-foreground">
                                 {' '}
                                 (via request)
                              </span>
                           )}
                        </p>

                        <Tooltip>
                           <TooltipTrigger
                              render={
                                 <span className="shrink-0 phone:text-sm phone:text-muted-foreground phone:self-end">
                                    {timeAgo(c.createdAt)}
                                 </span>
                              }
                           />
                           <TooltipContent>
                              <span>{formatDate(c.createdAt)}</span>
                           </TooltipContent>
                        </Tooltip>
                     </li>
                  ))}
               </ul>

               {!!data.roleChanges?.length && (
                  <AppPagination
                     currentPage={page}
                     totalPages={data.totalPages ?? 1}
                     onPageChange={handlePageChange}
                  />
               )}
            </>
         )}
      </div>
   );
}

export default AuditLogTab;
