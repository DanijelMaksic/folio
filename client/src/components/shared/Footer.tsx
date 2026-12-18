import Logo from '@/components/shared/Logo';
import { Link } from 'react-router-dom';
import { useSession } from '@/lib/auth-client';

const linkStyle =
   'text-sm text-muted-foreground hover:text-primary hover:underline underline-offset-4';

function FooterNav({
   title,
   links,
}: {
   title: string;
   links: { to: string; label: string; state?: { card: string } }[];
}) {
   return (
      <nav aria-label={title}>
         <h2 className="text-sm font-semibold">{title}</h2>
         <ul className="mt-3 flex flex-col gap-2">
            {links.map((link) => (
               <li key={link.to}>
                  <Link to={link.to} className={linkStyle} state={link.state}>
                     {link.label}
                  </Link>
               </li>
            ))}
         </ul>
      </nav>
   );
}

function Footer() {
   const { data: session } = useSession();
   const user = session?.user;

   const explore = [
      { to: '/documents', label: 'Documents' },
      { to: '/collections', label: 'Collections' },
      { to: '/guide', label: 'Guide' },
      ...(user ? [{ to: '/dashboard', label: 'Dashboard' }] : []),
   ];

   const account = user
      ? [
           { to: `/users/${user.username}`, label: 'Profile' },
           { to: '/settings', label: 'Settings' },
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
      <footer className="bg-background px-20 py-8 dark:bg-muted">
         <div className="flex gap-12 pb-2">
            <div className="max-w-xs">
               <Logo type="small" />
               <p className="mt-3 text-sm text-muted-foreground">
                  Collaborative transcription of historical documents.
               </p>
            </div>

            <div className="flex gap-16">
               <FooterNav title="Explore" links={explore} />
               <FooterNav title="Account" links={account} />
            </div>
         </div>

         <div className="mt-10 flex items-center justify-between gap-4 border-t pt-6 text-sm text-muted-foreground">
            <span>© 2026. Project for portfolio purposes.</span>
            <a
               href="https://github.com/DanijelMaksic/folio"
               target="_blank"
               rel="noreferrer"
               className="hover:text-primary hover:underline underline-offset-4"
            >
               Source code on GitHub
            </a>
         </div>
      </footer>
   );
}

export default Footer;
