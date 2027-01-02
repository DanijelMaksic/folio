import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { Link } from 'react-router-dom';
import SectionHeading from '@/components/shared/SectionHeading';
import { UserRoundX } from 'lucide-react';
import { UserListSkeleton } from '@/components/dashboard/DashboardSkeletons';

type Editor = { id: string; username: string; name: string };

function PromoteAdmins() {
   const utils = trpc.useUtils();
   const [selected, setSelected] = useState<Editor | null>(null);

   const { data: editors, isLoading } = trpc.admin.listEditors.useQuery();

   const promote = trpc.admin.setUserRole.useMutation({
      onSuccess: () => {
         utils.admin.listEditors.invalidate();
         setSelected(null);
      },
   });

   function close() {
      if (promote.isPending) return;
      promote.reset();
      setSelected(null);
   }

   const [animateIn] = useState(isLoading);

   if (isLoading) return <UserListSkeleton />;

   return (
      <section className={`space-y-3 ${animateIn ? 'page-enter' : ''}`}>
         <div className="phone:hidden">
            <SectionHeading
               title="Promote editors to admin role"
               count={editors?.length}
            />
         </div>
         <div className="hidden phone:block">
            <SectionHeading title="Editor list" count={editors?.length} />
         </div>

         {!editors?.length ? (
            <div className="rounded-lg p-10 text-center text-stone-500 flex flex-col items-center">
               <UserRoundX
                  size={90}
                  strokeWidth={1.4}
                  className="text-stone-400 dark:text-stone-700 mb-1"
               />
               <p className="font-medium">No editors to promote</p>
               <p className="">
                  Editors will appear here once they are assigned the role
               </p>
            </div>
         ) : (
            <ul className="divide-y rounded-md border bg-background dark:bg-input/15">
               {editors.map((e) => (
                  <li
                     key={e.id}
                     className="flex phone:flex-col items-center justify-between gap-3 p-3"
                  >
                     <div className="flex items-center phone:self-start gap-3 text-sm">
                        {e.image ? (
                           <Link to={`/users/${e.username}`}>
                              <img
                                 src={e.image}
                                 referrerPolicy="no-referrer"
                                 alt={`${e.username}'s avatar`}
                                 className="group relative size-12 overflow-hidden rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none border-2"
                              />
                           </Link>
                        ) : (
                           <Link
                              to={`/users/${e.username}`}
                              className="flex size-10 shrink-0 items-center justify-center rounded-full border bg-muted text-sm font-medium uppercase hover:border-primary transition"
                           >
                              {e.username[0]}
                           </Link>
                        )}

                        <div className="flex flex-col text-sm">
                           <Link
                              to={`/users/${e.username}`}
                              className="font-medium text-[1rem] hover:underline underline-offset-4 hover:text-primary hover:border-primary transition"
                           >
                              {e.name}
                           </Link>
                        </div>
                     </div>

                     <div className="flex items-center gap-3 phone:grid phone:grid-cols-2 phone:w-full">
                        <Link
                           to={`/users/${e.username}`}
                           className="border rounded-md px-3 py-2 font-medium hover:bg-muted phone:text-center"
                        >
                           View profile
                        </Link>
                        <Button onClick={() => setSelected(e)}>
                           Make admin
                        </Button>
                     </div>
                  </li>
               ))}
            </ul>
         )}

         <Dialog open={!!selected} onOpenChange={(open) => !open && close()}>
            <DialogContent>
               <DialogHeader>
                  <DialogTitle>
                     Make @{selected?.username} an admin?
                  </DialogTitle>
                  <DialogDescription>
                     Admins can change roles and review role requests. They will
                     be signed out and must sign in again with an email code.
                     The change is recorded in the audit log.
                  </DialogDescription>
               </DialogHeader>

               {promote.error && (
                  <p className="text-sm text-error">{promote.error.message}</p>
               )}

               <DialogFooter>
                  <Button
                     variant="outline"
                     onClick={close}
                     disabled={promote.isPending}
                  >
                     Cancel
                  </Button>
                  <Button
                     disabled={promote.isPending}
                     onClick={() =>
                        selected &&
                        promote.mutate({ userId: selected.id, role: 'admin' })
                     }
                     className="dark:font-semibold"
                  >
                     {promote.isPending ? 'Promoting...' : 'Make admin'}
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>
      </section>
   );
}

export default PromoteAdmins;
