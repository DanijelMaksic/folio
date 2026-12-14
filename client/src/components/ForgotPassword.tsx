import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { requestPasswordReset } from '@/lib/auth-client';
import { zodResolver } from '@/lib/zod-resolver';
import { useForm } from 'react-hook-form';
import { sendResetPasswordEmailSchema, SendResetPasswordInput } from '@shared';

const COOLDOWN_SECONDS = 60;

export function ForgotPassword({
   openSignInCard,
}: {
   openSignInCard: () => void;
}) {
   const [error, setError] = useState<string | null>(null);
   const [isSending, setIsSending] = useState(false);
   const [cooldown, setCooldown] = useState(0);

   const {
      register,
      handleSubmit,
      formState: { errors },
   } = useForm<SendResetPasswordInput>({
      resolver: zodResolver(sendResetPasswordEmailSchema),
   });

   const onSendResetPasswordEmail = async (values: SendResetPasswordInput) => {
      setIsSending(true);
      setError(null);

      const { error } = await requestPasswordReset({
         email: values.email,
         redirectTo: `${import.meta.env.VITE_CLIENT_URL}/reset-password`,
      });

      setIsSending(false);

      if (error) {
         setError(error.message ?? 'Could not send email');
      }

      setCooldown(COOLDOWN_SECONDS);
   };

   useEffect(() => {
      if (cooldown <= 0) return;
      const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
      return () => clearInterval(timer);
   }, [cooldown]);

   return (
      <Card className="min-w-lg shadow-2xl p-10">
         <CardHeader>
            <CardTitle className="text-2xl">Reset your password</CardTitle>
         </CardHeader>
         <CardContent>
            <form
               noValidate
               onSubmit={handleSubmit(onSendResetPasswordEmail)}
               className={`space-y-4 ${isSending ? 'pointer-events-none opacity-65' : ''}`}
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

               {error && <p className="text-sm text-destructive">{error}</p>}

               <Button
                  type="submit"
                  className="w-full dark:font-semibold text-[1rem]"
                  disabled={cooldown > 0 || isSending}
               >
                  {cooldown > 0
                     ? `Resend in ${cooldown}s`
                     : isSending
                       ? 'Sending...'
                       : 'Send'}
               </Button>
               <div className="flex justify-center gap-1">
                  <button
                     onClick={openSignInCard}
                     type="button"
                     className="text-primary underline underline-offset-4 hover:text-primary-hover transition "
                  >
                     Back to sign in
                  </button>
               </div>
            </form>
         </CardContent>
      </Card>
   );
}
