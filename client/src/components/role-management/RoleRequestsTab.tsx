import RejectRoleRequestModal from '@/components/role-management/RejectRoleRequestModal';
import { trpc } from '@/lib/trpc';
import { AppRouter } from '@server/trpc/router';
import { TRPCClientErrorLike } from '@trpc/client';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuItem,
   DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ArrowUpDown, Check, ChevronDown, UserRoundCheck } from 'lucide-react';
import SectionHeading from '@/components/shared/SectionHeading';
import ApproveRoleRequestModal from '@/components/documents/ApproveRequestModal';
import { RequestsSkeleton } from '@/components/dashboard/DashboardSkeletons';

export const dateFormatter = new Intl.DateTimeFormat(undefined, {
   dateStyle: 'medium',
   timeStyle: 'short',
});

type RequestSort = 'newest' | 'oldest';

const SORTS: RequestSort[] = ['newest', 'oldest'];

const SORT_LABELS: Record<RequestSort, string> = {
   newest: 'Newest',
   oldest: 'Oldest',
};

function RoleRequestsTab() {
   const [approveId, setApproveId] = useState<string | null>(null);
   const [listError, setListError] = useState('');
   const [rejectingId, setRejectingId] = useState<string | null>(null);
   const [rejectError, setRejectError] = useState('');
   const [searchParams, setSearchParams] = useSearchParams();

   const utils = trpc.useUtils();

   const rawSort = searchParams.get('sort') as RequestSort | null;
   const sort: RequestSort =
      rawSort && SORTS.includes(rawSort) ? rawSort : 'newest';

   const { data, isLoading, isError } = trpc.admin.listRoleRequests.useQuery(
      {
         sort,
      },
      { placeholderData: (prev) => prev },
   );

   const approve = trpc.admin.approveRoleRequest.useMutation({
      onSuccess: () => utils.admin.listRoleRequests.invalidate(),
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         setListError(err.message);
         utils.admin.listRoleRequests.invalidate();
      },
      onSettled: () => setApproveId(null),
   });

   const reject = trpc.admin.rejectRoleRequest.useMutation({
      onSuccess: () => {
         utils.admin.listRoleRequests.invalidate();
         setRejectingId(null);
      },
      onError: (err: TRPCClientErrorLike<AppRouter>) => {
         setRejectError(err.message);
      },
   });

   const handleSetSort = (newSort: RequestSort) => {
      setSearchParams((prev) => {
         const next = new URLSearchParams(prev);
         if (newSort === 'newest') next.delete('sort');
         else next.set('sort', newSort);
         next.set('page', '1');
         return next;
      });
   };

   const handleApprove = () => {
      if (!approveId) return;
      setListError('');
      approve.mutate({ id: approveId });
   };

   const busy = approve.isPending || reject.isPending;

   const [animateIn] = useState(isLoading);

   if (isLoading) return <RequestsSkeleton />;

   if (isError || !data) {
      return (
         <p className="text-sm text-error">Could not load role requests.</p>
      );
   }

   const rejecting = data.find((r) => r.id === rejectingId);
   const approving = data.find((a) => a.id === approveId);

   return (
      <div className={`${animateIn ? 'page-enter' : ''}`}>
         {listError && (
            <p role="alert" className="text-sm text-error">
               {listError}
            </p>
         )}

         <div className="flex items-center justify-between gap-3 mb-3">
            <div className="phone:hidden">
               <SectionHeading title="Pending requests" count={data?.length} />
            </div>
            <div className="hidden phone:block">
               <SectionHeading title="Requests" count={data?.length} />
            </div>

            {!!data.length && (
               <div
                  className={`flex items-center gap-2.5 ${!data?.length ? 'opacity-50 pointer-events-none' : ''}`}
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
            )}
         </div>

         {data.length === 0 ? (
            <div className="rounded-lg p-10 text-center text-stone-500 flex flex-col text-[1rem] items-center">
               <UserRoundCheck
                  size={90}
                  strokeWidth={1.4}
                  className="text-stone-400 dark:text-stone-700 mb-1"
               />
               <p className="font-medium">No pending requests</p>
               <p className="text-sm">New role requests will show up here</p>
            </div>
         ) : (
            <ul className="space-y-4 dark:bg-input/30 rounded-lg bg-background">
               {data.map((request) => {
                  return (
                     <li
                        key={request.id}
                        data-testid="role-request"
                        className="space-y-4 rounded-lg border dark:border-input/0 p-4"
                     >
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                           <div className="min-w-0 flex items-center gap-3">
                              {request.userAvatar ? (
                                 <Link to={`/users/${request.username}`}>
                                    <img
                                       src={request.userAvatar}
                                       referrerPolicy="no-referrer"
                                       alt={`${request.username}'s avatar`}
                                       className="group relative size-12 overflow-hidden rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none border-2 hover:border-primary transition"
                                    />
                                 </Link>
                              ) : (
                                 <Link
                                    to={`/users/${request.username}`}
                                    className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-medium uppercase hover:border-primary transition"
                                 >
                                    {request?.username?.[0]}
                                 </Link>
                              )}

                              <div>
                                 <Link
                                    className="hover:underline font-medium text-lg underline-offset-4 hover:text-primary"
                                    to={`/users/${request.username}`}
                                 >
                                    {request.name}
                                 </Link>

                                 <p className="break-all text-sm text-muted-foreground">
                                    @{request.username}
                                 </p>
                              </div>
                           </div>
                           <p className="text-sm text-muted-foreground">
                              {dateFormatter.format(
                                 new Date(request.createdAt),
                              )}
                           </p>
                        </div>

                        <p className="text-sm">
                           <span className="capitalize">
                              {request.currentRole}
                           </span>
                           {' → '}
                           <span className="rounded-full border px-2 py-0.5 text-xs font-medium capitalize">
                              {request.requestedRole}
                           </span>
                        </p>

                        <blockquote className="whitespace-pre-wrap break-words dark:bg-input/50 bg-accent border border-stone-200 dark:border-none px-4 py-3 rounded-md">
                           {request.message}
                        </blockquote>

                        <div className="flex justify-end gap-2 phone:grid phone:grid-cols-2">
                           <Button
                              variant="destructive"
                              disabled={busy}
                              onClick={() => {
                                 setRejectError('');
                                 setRejectingId(request.id);
                              }}
                              className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                           >
                              Reject
                           </Button>
                           <Button
                              disabled={approve.isPending}
                              onClick={() => setApproveId(request.id)}
                              className="dark:font-semibold"
                           >
                              Approve
                           </Button>
                        </div>
                     </li>
                  );
               })}
            </ul>
         )}

         <RejectRoleRequestModal
            open={!!rejecting}
            applicant={rejecting ? rejecting.name || rejecting.username : ''}
            isPending={reject.isPending}
            error={rejectError}
            onConfirm={(reason) =>
               reject.mutate({ id: rejectingId!, reason: reason || undefined })
            }
            onClose={() => {
               setRejectingId(null);
               setRejectError('');
            }}
         />

         {approveId && (
            <ApproveRoleRequestModal
               onApprove={handleApprove}
               busy={busy}
               isPending={approve.isPending}
               onClose={() => setApproveId(null)}
               applicant={approving?.name!}
            />
         )}
      </div>
   );
}

export default RoleRequestsTab;
