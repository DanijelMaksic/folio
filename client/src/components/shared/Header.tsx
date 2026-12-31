import Logo from '@/components/shared/Logo';
import Nav from '@/components/shared/Nav';

function Header() {
   return (
      <header className="relative flex items-center gap-8 px-20 tablet:px-4 py-3 bg-background dark:bg-muted shadow-sm z-10">
         <Logo type="small" />
         <Nav />
      </header>
   );
}

export default Header;
