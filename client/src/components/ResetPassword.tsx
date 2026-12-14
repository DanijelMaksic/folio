import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { resetPassword } from '@/lib/auth-client';
import { zodResolver } from '@/lib/zod-resolver';
import { useForm } from 'react-hook-form';
import { ResetPasswordInput, resetPasswordSchema } from '@shared';
import Logo from '@/components/shared/Logo';
import { useNavigate, useSearchParams } from 'react-router-dom';

export function ResetPassword() {
   const [error, setError] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);

   const [searchParams] = useSearchParams();
   const token = searchParams.get('token') ?? undefined;
   const invalidLink = !token || searchParams.get('error') === 'INVALID_TOKEN';

   const navigate = useNavigate();

   const {
      register,
      handleSubmit,
      formState: { errors },
   } = useForm<ResetPasswordInput>({
      resolver: zodResolver(resetPasswordSchema),
   });

   const onResetPassword = async (values: ResetPasswordInput) => {
      setLoading(true);
      setError(null);

      if (!token) return;

      const { error } = await resetPassword({
         newPassword: values.newPassword,
         token,
      });

      setLoading(false);

      if (error) {
         setError(error.message ?? 'Could not reset password');
      }

      navigate('/sign-in', { replace: true, state: { passwordReset: true } });
   };

   return (
      <div className="min-h-screen flex items-center justify-center">
         <div className="flex flex-col items-center gap-8 mb-26">
            <Logo type="large" />

            <Card className="min-w-lg shadow-2xl p-10">
               <CardHeader>
                  <CardTitle className="text-2xl">
                     Reset your password
                  </CardTitle>
               </CardHeader>
               <CardContent>
                  {invalidLink ? (
                     <div className="space-y-4">
                        <p className="text-muted-foreground">
                           This reset link is invalid or has expired.
                        </p>
                        <button
                           onClick={() =>
                              navigate('/sign-in', {
                                 replace: true,
                                 state: { card: 'reset-password' },
                              })
                           }
                           type="button"
                           className="text-primary underline underline-offset-4"
                        >
                           Request a new link
                        </button>
                     </div>
                  ) : (
                     <form
                        noValidate
                        onSubmit={handleSubmit(onResetPassword)}
                        className={`space-y-4 ${loading ? 'pointer-events-none opacity-65' : ''}`}
                     >
                        <div className="space-y-2">
                           <Label htmlFor="new-password">New password</Label>
                           <Input
                              id="new-password"
                              type="password"
                              autoComplete="new-password"
                              placeholder="••••••••"
                              aria-invalid={!!errors.newPassword}
                              aria-describedby={
                                 errors.newPassword
                                    ? 'new-password-error'
                                    : undefined
                              }
                              {...register('newPassword')}
                           />
                           {errors.newPassword && (
                              <p className="text-sm text-destructive">
                                 {errors.newPassword.message}
                              </p>
                           )}
                        </div>

                        {error && (
                           <p className="text-sm text-destructive">{error}</p>
                        )}

                        <Button
                           type="submit"
                           className="w-full dark:font-semibold text-[1rem]"
                           disabled={loading}
                        >
                           {loading ? 'Reseting...' : 'Reset'}
                        </Button>
                     </form>
                  )}
               </CardContent>
            </Card>
         </div>
      </div>
   );
}
