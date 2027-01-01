import { PenTool } from 'lucide-react';
import { Link } from 'react-router-dom';

function Logo({ type }: { type: 'large' | 'small' }) {
   return (
      <Link
         to="/"
         className={`${type === 'large' ? 'text-4xl' : 'text-xl'} font-bold font-logo tracking-wide text-primary flex items-center gap-1.5 w-fit`}
      >
         <PenTool
            size={type === 'large' ? 32 : 20}
            strokeWidth={type === 'large' ? 1.7 : 1.9}
         />
         FOLIO
      </Link>
   );
}

export default Logo;
