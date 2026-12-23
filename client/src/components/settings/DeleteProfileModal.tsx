import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@/lib/zod-resolver';
import { deleteUser, useSession } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DeleteProfileFormInput, deleteProfileFormSchema } from '@shared';
import { DRAFT_PREFIX } from '@/hooks/useLocalDraft';
import PasswordInput from '@/components/shared/PasswordInput';

function clearLocalData() {
   localStorage.removeItem('folio-viewer');
   Object.keys(localStorage)
      .filter((k) => k.startsWith(DRAFT_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
}

interface DeleteProfileModalProps {
   open: boolean;
   onOpenChange: (open: boolean) => void;
   hasPassword: boolean | null;
}

function DeleteProfileModal({
   open,
   onOpenChange,
   hasPassword,
}: DeleteProfileModalProps) {
   const [confirmText, setConfirmText] = useState('');
   const [oauthError, setOauthError] = useState<string | null>(null);
   const [pending, setPending] = useState(false);

   const navigate = useNavigate();

   const { data: session } = useSession();

   const {
      register,
      handleSubmit,
      reset,
      setError,
      formState: { errors, isSubmitting },
   } = useForm<DeleteProfileFormInput>({
      resolver: zodResolver(deleteProfileFormSchema),
      defaultValues: { password: '' },
   });

   const busy = isSubmitting || pending;

   useEffect(() => {
      if (!open) return;
      reset({ password: '' });
      setConfirmText('');
      setOauthError(null);
      setPending(false);
   }, [open, reset]);

   async function onSubmit({ password }: DeleteProfileFormInput) {
      const { error } = await deleteUser({ password });

      if (error) {
         setError('password', {
            message:
               error.code === 'INVALID_PASSWORD'
                  ? 'Password is incorrect'
                  : (error.message ?? 'Could not delete your profile'),
         });
         return;
      }

      clearLocalData();
      navigate('/sign-in', { replace: true });
   }

   async function onOAuthDelete() {
      setPending(true);
      setOauthError(null);

      const { error } = await deleteUser({});

      if (error) {
         setPending(false);
         setOauthError(
            error.code === 'SESSION_EXPIRED'
               ? 'For security, sign in again and retry.'
               : (error.message ?? 'Could not delete your profile'),
         );
         return;
      }

      clearLocalData();
      navigate('/sign-in', { replace: true });
   }

   return (
      <Dialog open={open} onOpenChange={busy ? undefined : onOpenChange}>
         <DialogContent className="sm:max-w-md">
            <DialogHeader>
               <DialogTitle className="text-lg font-semibold">
                  Delete profile
               </DialogTitle>
               <DialogDescription>
                  This permanently deletes your profile, your documents and
                  their pages. Approved transcriptions you made on other
                  people's documents stay, shown as "Deleted user". Everything
                  else you contributed is removed. This cannot be undone.
               </DialogDescription>
            </DialogHeader>

            <form
               onSubmit={
                  hasPassword
                     ? handleSubmit(onSubmit)
                     : (e) => {
                          e.preventDefault();
                          onOAuthDelete();
                       }
               }
               className={`space-y-4 ${busy ? 'pointer-events-none opacity-65' : ''}`}
               noValidate
            >
               {hasPassword ? (
                  <div className="space-y-2">
                     <Label htmlFor="delete-password">
                        Enter your password to confirm
                     </Label>
                     <PasswordInput
                        id="delete-password"
                        autoComplete="current-password"
                        aria-invalid={!!errors.password}
                        {...register('password')}
                     />
                     {errors.password && (
                        <p role="alert" className="text-sm text-error">
                           {errors.password.message}
                        </p>
                     )}
                  </div>
               ) : (
                  <div className="space-y-2">
                     <Label htmlFor="delete-confirm">
                        Type{' '}
                        <span className="font-semibold">
                           {session?.user.username}
                        </span>{' '}
                        to confirm
                     </Label>
                     <Input
                        id="delete-confirm"
                        autoComplete="off"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                     />
                  </div>
               )}

               {oauthError && (
                  <p role="alert" className="text-sm text-error">
                     {oauthError}
                  </p>
               )}

               <DialogFooter>
                  <Button
                     type="button"
                     variant="outline"
                     onClick={() => onOpenChange(false)}
                     disabled={busy}
                  >
                     Cancel
                  </Button>
                  <Button
                     type="submit"
                     variant="destructive"
                     disabled={
                        busy ||
                        (!hasPassword && confirmText !== session?.user.username)
                     }
                     className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200"
                  >
                     {busy ? 'Deleting...' : 'Delete my profile'}
                  </Button>
               </DialogFooter>
            </form>
         </DialogContent>
      </Dialog>
   );
}

export default DeleteProfileModal;
