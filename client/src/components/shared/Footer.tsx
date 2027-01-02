import Logo from '@/components/shared/Logo';
import { Link } from 'react-router-dom';
import { useSession } from '@/lib/auth-client';

const linkStyle =
   'text-sm text-muted-foreground hover:text-primary hover:underline underline-offset-4';

type FooterLink = { to: string; label: string; state?: { card: 'sign-up' } };

function Footer() {
   const { data: session } = useSession();
   const user = session?.user;

   const explore: FooterLink[] = [
      { to: '/documents', label: 'Documents' },
      { to: '/collections', label: 'Collections' },
      { to: '/guide', label: 'Guide' },
      ...(user ? [{ to: '/dashboard', label: 'Dashboard' }] : []),
   ];

   const account: FooterLink[] = user
      ? [
           { to: `/users/${user.username}`, label: 'Profile' },
           { to: '/dashboard/settings', label: 'Settings' },
        ]
      : [
           { to: '/sign-in', label: 'Sign in' },
           {
              to: '/sign-in',
              label: 'Create an account',
              state: { card: 'sign-up' },
           },
        ];

   return (
      <footer className="bg-background border-t dark:border-none px-20 tablet:px-4 py-6 dark:bg-muted">
         <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-4">
            <div className="max-w-sm">
               <Logo type="small" />
               <p className="mt-2 text-sm text-muted-foreground">
                  Collaborative transcription of historical documents.
               </p>
               <p className="mt-2 mb-1 text-xs text-muted-foreground">
                  © 2026. Project for portfolio purposes.{' '}
                  <a
                     href="https://github.com/DanijelMaksic/folio"
                     target="_blank"
                     rel="noreferrer"
                     className="hover:text-primary hover:underline underline-offset-4"
                  >
                     Source code
                  </a>
               </p>
            </div>

            <nav aria-label="Footer" className="phone-lg:hidden">
               <ul className="flex flex-wrap items-center phone:justify-center gap-y-2  gap-x-8 tablet:gap-x-3">
                  {[...explore, ...account].map((link) => (
                     <li
                        key={link.to + link.label}
                        className="tablet:not-last:after:ml-3 tablet:not-last:after:text-muted-foreground tablet:not-last:after:content-['·']"
                     >
                        <Link
                           to={link.to}
                           className={linkStyle}
                           state={link.state}
                        >
                           {link.label}
                        </Link>
                     </li>
                  ))}
               </ul>
            </nav>
         </div>
      </footer>
   );
}

export default Footer;
