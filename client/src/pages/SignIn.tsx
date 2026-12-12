import { signIn, useSession } from '@/lib/auth-client';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@/lib/zod-resolver';
import { SignInInput, signInSchema } from '@shared';
import { Link } from 'react-router-dom';
import { Checkbox } from '@/components/ui/checkbox';

export default function SignIn() {
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);
   const [rememberMe, setRememberMe] = useState(true);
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

   return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="flex flex-col items-center gap-8 mb-26">
            <Link to="/" className="text-3xl font-semibold">
               FOLIO
            </Link>

            <Card className="min-w-lg shadow-2xl p-10">
               <CardHeader>
                  <CardTitle className="text-2xl">
                     Sign in to your account
                  </CardTitle>
               </CardHeader>
               <CardContent>
                  <form
                     noValidate
                     onSubmit={handleSubmit(onSignIn)}
                     className={`space-y-4 ${loading ? 'pointer-events-none opacity-65' : ''}`}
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
                           <p className="text-sm text-destructive">
                              {errors.email.message}
                           </p>
                        )}
                     </div>
                     <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                           id="password"
                           aria-invalid={!!errors.password}
                           type="password"
                           {...register('password')}
                           placeholder="••••••••"
                           required
                        />
                     </div>
                     {errors.password && (
                        <p className="text-sm text-destructive">
                           {errors.password.message}
                        </p>
                     )}
                     {error && (
                        <p className="text-sm text-destructive">{error}</p>
                     )}

                     <div className="flex items-center justify-between gap-3 mb-6 text-muted-foreground">
                        <div className="flex items-center gap-2 mr-4">
                           <Checkbox
                              onCheckedChange={() => setRememberMe(!rememberMe)}
                              className="border-border"
                              id="remember-checkbox"
                              name="remember-checkbox"
                              checked={rememberMe}
                           />

                           <label htmlFor="remember-checkbox">
                              Remember me
                           </label>
                        </div>

                        <Link
                           to="/"
                           className="hover:text-primary hover:underline underline-offset-4"
                        >
                           Forgot password?
                        </Link>
                     </div>

                     <Button
                        type="submit"
                        className="w-full dark:font-semibold text-[1rem]"
                        disabled={loading}
                     >
                        {loading ? 'Signing in...' : 'Sign in'}
                     </Button>

                     <div className="flex justify-center gap-1">
                        <span>Are you new?</span>
                        <Link
                           to="/sign-up"
                           className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
                        >
                           Create an account
                        </Link>
                     </div>
                  </form>
               </CardContent>
            </Card>
         </div>
      </div>
   );
}
