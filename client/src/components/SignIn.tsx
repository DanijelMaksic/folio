import { signIn, useSession } from '@/lib/auth-client';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zod-resolver';
import { SignInInput, signInSchema } from '@shared';
import { Checkbox } from '@/components/ui/checkbox';
import { GoogleButton } from '@/components/shared/GoogleButton';
import PasswordInput from '@/components/shared/PasswordInput';

interface Props {
   openSignUpCard: () => void;
   openResetPasswordCard: () => void;
}

export function SignIn({ openSignUpCard, openResetPasswordCard }: Props) {
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);
   const [googleLoading, setGoogleLoading] = useState(false);
   const busy = loading || googleLoading;
   const [rememberMe, setRememberMe] = useState(true);

   const location = useLocation();
   const passwordReset = location.state?.passwordReset === true;

   const navigate = useNavigate();

   const {
      register,
      handleSubmit,
      formState: { errors },
   } = useForm<SignInInput>({
      resolver: zodResolver(signInSchema),
   });

   const { refetch } = useSession();

   const onSignIn = async (values: SignInInput) => {
      setLoading(true);
      setError(null);

      const { data, error } = await signIn.email({
         email: values.email,
         password: values.password,
         rememberMe,
      });

      setLoading(false);

      if (error) {
         setError(error.message ?? 'Sign in failed');
      } else if (data && !('twoFactorRedirect' in data)) {
         await refetch();

         navigate('/dashboard', {
            replace: true,
         });
      }
   };

   const handleGoogle = async () => {
      setGoogleLoading(true);
      setError(null);
      const { error } = await signIn.social({
         provider: 'google',
         callbackURL: `${window.location.origin}/dashboard`,
         errorCallbackURL: `${window.location.origin}/sign-in`,
      });
      if (error) {
         setGoogleLoading(false);
         setError(error.message ?? 'Google sign in failed');
      }
   };

   useEffect(() => {
      const onPageShow = (e: PageTransitionEvent) => {
         if (e.persisted) setGoogleLoading(false);
      };
      window.addEventListener('pageshow', onPageShow);
      return () => window.removeEventListener('pageshow', onPageShow);
   }, []);

   return (
      <Card className="w-full shadow-2xl p-10 phone-lg:p-6 phone:p-0 phone:py-6">
         {' '}
         <CardHeader>
            <CardTitle className="text-2xl phone:text-xl">
               Sign in to your account
            </CardTitle>
         </CardHeader>
         <CardContent>
            {passwordReset && (
               <p role="status" className="text-sm text-primary mb-4">
                  Password updated. Sign in with your new password.
               </p>
            )}

            <form
               noValidate
               onSubmit={handleSubmit(onSignIn)}
               className={`space-y-4 ${busy ? 'pointer-events-none opacity-65' : ''}`}
            >
               <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                     id="email"
                     type="email"
                     aria-invalid={!!errors.email}
                     {...register('email')}
                     placeholder="you@example.com"
                     required
                  />
                  {errors.email && (
                     <p className="text-sm text-error">
                        {errors.email.message}
                     </p>
                  )}
               </div>
               <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <PasswordInput
                     id="password"
                     aria-invalid={!!errors.password}
                     {...register('password')}
                     placeholder="••••••••"
                     required
                  />
               </div>
               {errors.password && (
                  <p className="text-sm text-error">
                     {errors.password.message}
                  </p>
               )}
               {error && <p className="text-sm text-error">{error}</p>}

               <div className="flex items-center justify-between gap-3 mb-6 text-muted-foreground">
                  <div className="flex items-center gap-2 mr-4">
                     <Checkbox
                        onCheckedChange={() => setRememberMe(!rememberMe)}
                        className="border-border"
                        id="remember-checkbox"
                        name="remember-checkbox"
                        checked={rememberMe}
                     />

                     <label htmlFor="remember-checkbox">Remember me</label>
                  </div>

                  <button
                     onClick={openResetPasswordCard}
                     type="button"
                     className="hover:text-primary hover:underline underline-offset-4"
                  >
                     Forgot password?
                  </button>
               </div>

               <Button
                  type="submit"
                  className="w-full dark:font-semibold text-[1rem]"
                  disabled={busy}
               >
                  {loading ? 'Signing in...' : 'Sign in'}
               </Button>

               <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> or{' '}
                  <span className="h-px flex-1 bg-border" />
               </div>
               <GoogleButton
                  onClick={handleGoogle}
                  disabled={busy}
                  loading={googleLoading}
               />

               <div className="flex justify-center gap-1">
                  <span>Are you new?</span>
                  <button
                     onClick={openSignUpCard}
                     type="button"
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                  >
                     Create an account
                  </button>
               </div>
            </form>
         </CardContent>
      </Card>
   );
}
