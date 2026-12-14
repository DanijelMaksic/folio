import Logo from '@/components/shared/Logo';
import Nav from '@/components/shared/Nav';
import { Link } from 'react-router-dom';

function Header() {
   return (
      <div className="flex items-center justify-between gap-3 px-20 py-3 bg-background dark:bg-muted shadow-sm z-10">
         <Logo type="small" />
         <Nav />
      </div>
   );
}

export default Header;
