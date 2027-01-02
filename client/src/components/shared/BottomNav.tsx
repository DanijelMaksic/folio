import { NavLink } from 'react-router-dom';
import {
   BookOpen,
   FileText,
   LayoutDashboard,
   Library,
   LogIn,
} from 'lucide-react';
import { useSession } from '@/lib/auth-client';

function BottomNav() {
   const { data: session } = useSession();

   const links = [
      { to: '/documents', label: 'Documents', icon: FileText },
      { to: '/collections', label: 'Collections', icon: Library },
      { to: '/guide', label: 'Guide', icon: BookOpen },
      session
         ? { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }
         : { to: '/sign-in', label: 'Sign in', icon: LogIn },
   ];

   return (
      <nav
         aria-label="Main"
         className="sticky bottom-0 z-40 hidden shrink-0 grid-cols-4 border-t bg-background pb-[env(safe-area-inset-bottom)] dark:bg-muted tablet-sm:grid"
      >
         {links.map(({ to, label, icon: Icon }) => (
            <NavLink
               key={to}
               to={to}
               className="flex min-w-0 flex-col items-center gap-1 py-2 text-xs text-muted-foreground aria-[current=page]:font-medium aria-[current=page]:text-primary"
            >
               <Icon className="size-5" />
               <span className="max-w-full truncate">{label}</span>
            </NavLink>
         ))}
      </nav>
   );
}

export default BottomNav;
