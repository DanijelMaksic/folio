import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';

function PasswordInput({
   className = '',
   ...props
}: Omit<React.ComponentProps<typeof Input>, 'type'>) {
   const [visible, setVisible] = useState(false);

   return (
      <div className="relative">
         <Input
            {...props}
            type={visible ? 'text' : 'password'}
            className={`pr-10 ${className}`}
         />
         <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-stone-500 hover:text-primary focus-visible:text-primary focus-visible:outline-none"
         >
            {visible ? (
               <EyeOff className="size-5" />
            ) : (
               <Eye className="size-5" />
            )}
         </button>
      </div>
   );
}

export default PasswordInput;
