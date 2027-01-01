import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
   KeyRound,
   LayoutDashboard,
   ListChecks,
   LogOut,
   Settings,
   Tag,
} from 'lucide-react';
import { signOut, useSession } from '@/lib/auth-client';
import { isEditor } from '@shared';
import { useEffect, useRef } from 'react';
import { DRAFT_PREFIX } from '@/hooks/useLocalDraft';

function DashboardLayout() {
   const { data: session } = useSession();
   const role = session?.user.globalRole;
   const editor = !!role && isEditor(role);
   const admin = role === 'admin';
   const { pathname } = useLocation();
   const navigate = useNavigate();

   const scrollRef = useRef<HTMLDivElement>(null);

   useEffect(() => {
      scrollRef.current?.scrollTo(0, 0);
   }, [pathname]);

   const links = [
      {
         to: '/dashboard',
         label: 'Overview',
         icon: LayoutDashboard,
         show: true,
      },
      {
         to: '/dashboard/review',
         label: 'Review queue',
         icon: ListChecks,
         show: editor,
      },
      {
         to: '/dashboard/categories',
         label: 'Categories',
         icon: Tag,
         show: true,
      },
      {
         to: '/dashboard/roles',
         label: 'Role management',
         icon: KeyRound,
         show: admin,
      },
      {
         to: '/dashboard/settings',
         label: 'Profile settings',
         icon: Settings,
         show: true,
      },
   ];

   return (
      <div className="flex h-full flex-col lg:flex-row dark:border-t">
         <aside
            aria-label="Dashboard"
            className="ml-18 tablet:ml-4 tablet-sm:hidden shrink-0 overflow-y-auto py-8 lg:w-56 lg:border-r lg:pr-4 grid grid-rows-[1fr_auto]"
         >
            <nav className="flex flex-col gap-1">
               <h4 className="mb-3 px-3 text-sm font-medium text-muted-foreground">
                  Dashboard
               </h4>

               {links
                  .filter((link) => link.show)
                  .map(({ to, label, icon: Icon }) => (
                     <NavLink
                        key={to}
                        to={to}
                        end={to === '/dashboard'}
                        className="group flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-background dark:hover:bg-accent aria-[current=page]:bg-primary/10 aria-[current=page]:font-medium aria-[current=page]:text-primary"
                     >
                        <Icon className="size-4 text-muted-foreground group-aria-[current=page]:text-primary" />{' '}
                        {label}
                     </NavLink>
                  ))}
            </nav>

            <button
               type="button"
               onClick={() =>
                  signOut().then(() => {
                     Object.keys(localStorage)
                        .filter((k) => k.startsWith(DRAFT_PREFIX))
                        .forEach((k) => localStorage.removeItem(k));
                     navigate('/');
                  })
               }
               className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent"
            >
               <LogOut className="size-4 text-muted-foreground" />
               Sign out
            </button>
         </aside>

         <section
            ref={scrollRef}
            className="min-h-0 min-w-0 flex-1 overflow-y-auto pb-20"
         >
            <div
               className={`pt-8 pr-32 laptop:pr-18 tablet-sm:pr-6 phone:pr-4 pb-16 pl-12 tablet-sm:pl-6 phone:pl-4 ${pathname === '/dashboard' ? 'max-w-7xl' : 'max-w-4xl'}`}
            >
               <Outlet />
            </div>
         </section>
      </div>
   );
}

export default DashboardLayout;
