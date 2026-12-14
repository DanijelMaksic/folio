import Logo from '@/components/shared/Logo';
import { Link } from 'react-router-dom';

function Footer() {
   return (
      <div className="bg-background dark:bg-muted px-12 pt-6 pb-12 align-bottom shadow-sm z-10">
         <div>
            <Logo type="small" />
         </div>
         <span className="text-sm">
            © 2026. Project for portfolio purposes.
         </span>
      </div>
   );
}

export default Footer;
