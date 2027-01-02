import {
   NavigationMenu,
   NavigationMenuItem,
   NavigationMenuLink,
   NavigationMenuList,
} from '@/components/ui/navigation-menu';
import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuGroup,
   DropdownMenuItem,
   DropdownMenuSeparator,
   DropdownMenuTrigger,
   DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { signOut, useSession } from '@/lib/auth-client';
import { NavLink, useNavigate } from 'react-router-dom';
import {
   ChevronDown,
   KeyRound,
   ListChecks,
   LogOut,
   Settings,
   Tag,
   User,
} from 'lucide-react';
import { isEditor } from '@shared';
import ThemeToggle from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { DRAFT_PREFIX } from '@/hooks/useLocalDraft';

const linkStyle =
   'hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline hover:underline underline-offset-4';

function Nav() {
   const { data: session } = useSession();
   const user = session?.user;
   const navigate = useNavigate();

   const isAdmin = session?.user.globalRole === 'admin';

   return (
      <>
         <NavigationMenu>
            <NavigationMenuList className="gap-3 tablet-sm:hidden">
               <NavigationMenuItem>
                  <NavigationMenuLink
                     className={linkStyle}
                     render={
                        <NavLink to="/" end>
                           Home
                        </NavLink>
                     }
                  />
               </NavigationMenuItem>

               <NavigationMenuItem>
                  <NavigationMenuLink
                     className={linkStyle}
                     render={
                        <NavLink to="/documents" end={false}>
                           Documents
                        </NavLink>
                     }
                  />
               </NavigationMenuItem>

               <NavigationMenuItem>
                  <NavigationMenuLink
                     className={linkStyle}
                     render={
                        <NavLink to="/collections" end={false}>
                           Collections
                        </NavLink>
                     }
                  />
               </NavigationMenuItem>

               <NavigationMenuItem>
                  <NavigationMenuLink
                     className={linkStyle}
                     render={
                        <NavLink to="/guide" end={false}>
                           Guide
                        </NavLink>
                     }
                  />
               </NavigationMenuItem>

               {user && (
                  <NavigationMenuItem>
                     <NavigationMenuLink
                        className={linkStyle}
                        render={
                           <NavLink to="/dashboard" end={false}>
                              Dashboard
                           </NavLink>
                        }
                     />
                  </NavigationMenuItem>
               )}
            </NavigationMenuList>
         </NavigationMenu>

         <div className="ml-auto flex items-center gap-2.5">
            <ThemeToggle />

            <span className="text-stone-400 dark:text-stone-600 text-xl mr-3 mb-1">
               &#124;
            </span>

            {!user ? (
               <NavLink to="/sign-in" end={false}>
                  <Button className="text-sm px-3 rounded-md py-1">
                     Sign in
                  </Button>
               </NavLink>
            ) : (
               <>
                  <DropdownMenu modal={false}>
                     <DropdownMenuTrigger
                        render={
                           <button
                              type="button"
                              className="flex items-center gap-2 rounded-full border border-border py-1 pl-1 pr-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none bg-stone-50 dark:bg-secondary transition hover:border-primary"
                           >
                              {user.image ? (
                                 <img
                                    src={user.image}
                                    referrerPolicy="no-referrer"
                                    alt=""
                                    className="size-7 rounded-full object-cover border "
                                 />
                              ) : (
                                 <span className="flex size-8 items-center justify-center rounded-full bg-muted text-sm font-medium uppercase border">
                                    {user.username[0]}
                                 </span>
                              )}
                              <span className="text-sm font-medium max-w-32 truncate phone:hidden">
                                 {user.name}
                              </span>
                              <ChevronDown className="size-4 text-muted-foreground" />
                           </button>
                        }
                     />
                     <DropdownMenuContent className="min-w-fit">
                        <DropdownMenuGroup>
                           <DropdownMenuLabel>My Account</DropdownMenuLabel>
                           <DropdownMenuItem
                              onClick={() =>
                                 navigate(`/users/${user.username}`)
                              }
                           >
                              <User className="text-muted-foreground size-4 phone:size-5" />
                              Profile
                           </DropdownMenuItem>
                           <DropdownMenuItem
                              onClick={() => navigate('/dashboard/settings')}
                           >
                              <Settings className="text-muted-foreground size-4 phone:size-5" />
                              Profile settings
                           </DropdownMenuItem>
                           {isEditor(user.globalRole) && (
                              <>
                                 <DropdownMenuSeparator />

                                 <DropdownMenuItem
                                    onClick={() =>
                                       navigate('/dashboard/review')
                                    }
                                 >
                                    <ListChecks className="text-muted-foreground size-4 phone:size-5" />
                                    Review queue
                                 </DropdownMenuItem>
                              </>
                           )}

                           <DropdownMenuItem
                              onClick={() => navigate('/dashboard/categories')}
                           >
                              <Tag className="text-muted-foreground size-4 phone:size-5" />
                              Categories
                           </DropdownMenuItem>

                           {isAdmin && (
                              <DropdownMenuItem
                                 onClick={() => navigate('/dashboard/roles')}
                              >
                                 <KeyRound className="text-muted-foreground size-4 phone:size-5" />
                                 Role management
                              </DropdownMenuItem>
                           )}

                           <DropdownMenuSeparator />
                           <DropdownMenuItem
                              onClick={() =>
                                 signOut().then(() => {
                                    navigate('/');
                                    Object.keys(localStorage)
                                       .filter((k) =>
                                          k.startsWith(DRAFT_PREFIX),
                                       )
                                       .forEach((k) =>
                                          localStorage.removeItem(k),
                                       );
                                 })
                              }
                           >
                              <LogOut className="text-muted-foreground size-4 phone:size-5" />
                              Sign out
                           </DropdownMenuItem>
                        </DropdownMenuGroup>
                     </DropdownMenuContent>
                  </DropdownMenu>
               </>
            )}
         </div>
      </>
   );
}

export default Nav;
