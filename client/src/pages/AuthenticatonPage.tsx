import { ForgotPassword } from '@/components/ForgotPassword';
import Logo from '@/components/shared/Logo';
import { SignIn } from '@/components/SignIn';
import SignUp from '@/components/SignUp';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import HERO_IMAGE from '@/assets/hero.jpg';

export function AuthenticationPage() {
   const location = useLocation();
   const [card, setCard] = useState<'sign-in' | 'sign-up' | 'reset-password'>(
      location.state?.card ?? 'sign-in',
   );

   return (
      <div className="min-h-screen flex items-center justify-center">
         <img
            src={HERO_IMAGE}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 opacity-15 dark:opacity-3 -z-10 size-full object-cover grayscale"
         />

         <div
            className={`flex flex-col items-center gap-8 ${card === 'sign-in' ? 'mb-26' : 'mb-0'}`}
         >
            <Logo type="large" />

            {card === 'sign-in' && (
               <SignIn
                  openSignUpCard={() => setCard('sign-up')}
                  openResetPasswordCard={() => setCard('reset-password')}
               />
            )}
            {card === 'sign-up' && (
               <SignUp openSignInCard={() => setCard('sign-in')} />
            )}
            {card === 'reset-password' && (
               <ForgotPassword openSignInCard={() => setCard('sign-in')} />
            )}
         </div>
      </div>
   );
}
