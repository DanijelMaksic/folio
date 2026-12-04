import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import {
   RejectFormInput,
   rejectFormSchema,
   SubmittedTranscription,
} from '@shared';
import { zodResolver } from '@/lib/zod-resolver';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import TranscriptionText from '@/components/documents/TranscriptionText';

function ReviewPanel({
   submittedTranscription,
}: {
   submittedTranscription: SubmittedTranscription;
}) {
   const navigate = useNavigate();

   const {
      register,
      handleSubmit,
      setError,
      watch,
      formState: { errors },
   } = useForm<RejectFormInput>({
      resolver: zodResolver(rejectFormSchema),
      defaultValues: { reason: '' },
   });

   const reasonLength = watch('reason').length;

   const approveMutation = trpc.transcriptions.approve.useMutation({
      onSuccess: () => navigate('/review'),
      onError: (err) => setError('root', { message: err.message }),
   });

   const rejectMutation = trpc.transcriptions.reject.useMutation({
      onSuccess: () => navigate('/review'),
      onError: (err) => setError('reason', { message: err.message }),
   });

   const busy = approveMutation.isPending || rejectMutation.isPending;

   function handleApprove() {
      approveMutation.mutate({
         transcriptionId: submittedTranscription.id,
      });
   }

   function onReject({ reason }: RejectFormInput) {
      rejectMutation.mutate({
         transcriptionId: submittedTranscription.id,
         reason,
      });
   }

   return (
      <div className="border rounded-lg p-4 space-y-4">
         <h2 className="font-semibold">Review Transcription</h2>

         <div className="rounded bg-muted p-3 text-[1rem] whitespace-pre-wrap">
            {submittedTranscription.content === '' ? (
               <span className="text-muted-foreground">This page is blank</span>
            ) : (
               <TranscriptionText
                  className="font-serif leading-7"
                  content={submittedTranscription.content}
               />
            )}
         </div>

         <Button
            onClick={handleApprove}
            disabled={busy}
            className="dark:font-semibold"
         >
            {approveMutation.isPending ? 'Approving...' : 'Approve'}
         </Button>
         {errors.root && (
            <p className="text-sm text-destructive">{errors.root.message}</p>
         )}

         <form
            onSubmit={handleSubmit(onReject)}
            className={`space-y-4 ${rejectMutation.isPending ? 'pointer-events-none opacity-65' : ''}`}
            noValidate
         >
            <Textarea
               placeholder="Rejection reason..."
               rows={4}
               aria-invalid={!!errors.reason}
               {...register('reason')}
               className="max-h-66 overflow-y-auto wrap-anywhere"
            />
            <div className="flex justify-between text-sm">
               <p className="text-destructive">{errors?.reason?.message}</p>

               {reasonLength > 900 && (
                  <span
                     className={`${reasonLength! <= 1000 ? 'text-muted-foreground' : 'text-destructive'} tabular-nums`}
                  >
                     {reasonLength}/1000
                  </span>
               )}
            </div>
            <Button type="submit" variant="destructive" disabled={busy}>
               {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
            </Button>
         </form>
      </div>
   );
}

export default ReviewPanel;
