import { NavLink, Outlet } from 'react-router-dom';
import {
   FileCheck,
   LayoutDashboard,
   LogOut,
   Tags,
   UserRound,
   UsersRound,
} from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { isEditor } from '@shared';

function DashboardLayout() {
   const { data: session } = useSession();
   const role = session?.user.globalRole;
   const editor = !!role && isEditor(role);
   const admin = role === 'admin';

   const links = [
      {
         to: '/dashboard',
         label: 'Overview',
         icon: LayoutDashboard,
         show: true,
      },
      {
         to: '/dashboard/settings',
         label: 'Profile settings',
         icon: UserRound,
         show: true,
      },
      {
         to: '/dashboard/review',
         label: 'Review queue',
         icon: FileCheck,
         show: editor,
      },
      {
         to: '/dashboard/categories',
         label: 'Categories',
         icon: Tags,
         show: true,
      },
      {
         to: '/dashboard/roles',
         label: 'Role management',
         icon: UsersRound,
         show: admin,
      },
      {
         to: '/sign-out',
         label: 'Sign out',
         icon: LogOut,
         show: true,
      },
   ];

   return (
      <div className="mx-18 flex flex-col gap-6 lg:flex-row">
         <aside className="shrink-0 pt-8 lg:w-56 lg:border-r lg:pr-4">
            <p className="mb-3 px-3 text-sm font-medium text-muted-foreground">
               Dashboard
            </p>
            <nav
               aria-label="Dashboard"
               className="flex flex-wrap gap-1 lg:flex-col"
            >
               {links
                  .filter((link) => link.show)
                  .map(({ to, label, icon: Icon }) => (
                     <NavLink
                        key={to}
                        to={to}
                        end={to === '/dashboard'}
                        className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-accent aria-[current=page]:bg-primary/10 aria-[current=page]:font-medium aria-[current=page]:text-primary"
                     >
                        <Icon className="size-4" />
                        {label}
                     </NavLink>
                  ))}
            </nav>
         </aside>

         <div className="min-w-0 flex-1 pt-8 pb-16">
            <div className="mx-auto max-w-4xl">
               <Outlet />
            </div>
         </div>
      </div>
   );
}

export default DashboardLayout;
