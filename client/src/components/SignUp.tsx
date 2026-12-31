import { signUp, signIn } from '@/lib/auth-client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { zodResolver } from '@/lib/zod-resolver';
import { useForm } from 'react-hook-form';
import { SignUpInput, signUpSchema } from '@shared';
import { GoogleButton } from '@/components/shared/GoogleButton';
import PasswordInput from '@/components/shared/PasswordInput';

export default function SignUp({
   openSignInCard,
}: {
   openSignInCard: () => void;
}) {
   const [error, setError] = useState<string | null>(null);
   const [success, setSuccess] = useState(false);
   const [isPending, setIsPending] = useState(false);
   const [googleLoading, setGoogleLoading] = useState(false);
   const busy = isPending || googleLoading;

   const {
      register,
      handleSubmit,
      formState: { errors },
   } = useForm<SignUpInput>({
      resolver: zodResolver(signUpSchema),
   });

   const onSignUp = async (values: SignUpInput) => {
      setIsPending(true);
      setError(null);

      const { error } = await signUp.email({
         email: values.email,
         name: values.name,
         username: values.username,
         password: values.password,
         callbackURL: `${import.meta.env.VITE_CLIENT_URL}/`,
      });

      setIsPending(false);

      if (error) {
         setError(error.message ?? 'Registration failed');
      } else {
         setSuccess(true);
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

   if (success) {
      return (
         <Card className="min-w-lg shadow-2xl p-10">
            <CardContent className="pt-6">
               <p className="text-center text-muted-foreground">
                  Check your email (spam folder) to verify your account.
               </p>
            </CardContent>
         </Card>
      );
   }

   return (
      <Card className="w-full shadow-2xl p-10 phone-lg:p-6 phone:p-2 phone:py-6">
         <CardHeader>
            <CardTitle className="text-2xl phone:text-xl">
               Create your account
            </CardTitle>
         </CardHeader>
         <CardContent>
            <form
               noValidate
               onSubmit={handleSubmit(onSignUp)}
               className={`space-y-4 ${busy ? 'pointer-events-none opacity-65' : ''}`}
            >
               <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                     id="name"
                     aria-invalid={!!errors.name}
                     {...register('name')}
                     placeholder="John Doe"
                     required
                     disabled={busy}
                  />
                  {errors.name && (
                     <p className="text-sm text-error">{errors.name.message}</p>
                  )}
               </div>
               <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                     id="username"
                     aria-invalid={!!errors.username}
                     {...register('username')}
                     placeholder="johndoe"
                     required
                     disabled={busy}
                  />
                  {errors.username && (
                     <p className="text-sm text-error">
                        {errors.username.message}
                     </p>
                  )}
               </div>
               <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                     id="email"
                     type="email"
                     aria-invalid={!!errors.email}
                     {...register('email')}
                     placeholder="you@example.com"
                     required
                     disabled={busy}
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
                     placeholder="••••••••"
                     required
                     {...register('password')}
                     disabled={busy}
                  />
                  {errors.password && (
                     <p className="text-sm text-error">
                        {errors.password.message}
                     </p>
                  )}
               </div>
               {error && <p className="text-sm text-error">{error}</p>}
               <Button
                  type="submit"
                  className="w-full dark:font-semibold"
                  disabled={busy}
               >
                  {isPending ? 'Creating account...' : 'Sign up'}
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
                  <span>Already have an account?</span>
                  <button
                     type="button"
                     onClick={openSignInCard}
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                  >
                     Sign in
                  </button>
               </div>
            </form>
         </CardContent>
      </Card>
   );
}
