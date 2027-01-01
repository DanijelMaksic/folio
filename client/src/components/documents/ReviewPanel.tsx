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
import TranscriptionText from '@/components/documents/TranscriptionText';
import { useState } from 'react';
import RejectTranscriptionModal from '@/components/documents/RejectTranscriptionModal';
import ApproveTranscriptionModal from '@/components/documents/ApproveTranscriptionModal';

function ReviewPanel({
   submittedTranscription,
}: {
   submittedTranscription: SubmittedTranscription;
}) {
   const [isApproveOpen, setIsApproveOpen] = useState(false);
   const [isRejectOpen, setIsRejectOpen] = useState(false);
   const navigate = useNavigate();

   const {
      setError,
      formState: { errors },
   } = useForm<RejectFormInput>({
      resolver: zodResolver(rejectFormSchema),
      defaultValues: { reason: '' },
   });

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
      setIsApproveOpen(false);
   }

   function handleReject({ reason }: RejectFormInput) {
      rejectMutation.mutate({
         transcriptionId: submittedTranscription.id,
         reason,
      });
   }

   return (
      <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto rounded-md shadow-lg bg-background dark:bg-input/30 px-6 py-4">
         <div className="flex phone:flex-col shrink-0 items-center justify-between gap-6 border-b pb-3 phone:gap-3">
            <h2 className="font-semibold text-lg ">Review Transcription</h2>

            <div className="flex items-center gap-3">
               <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setIsRejectOpen(true)}
                  className="text-red-600 dark:bg-red-900 focus:bg-red-100 focus:text-red-700 transition-all dark:hover:bg-red-950 dark:text-red-200 phone:text-[1rem]"
               >
                  Reject
               </Button>

               <span className="text-muted-foreground hidden phone:block">
                  or
               </span>

               <Button
                  onClick={() => setIsApproveOpen(true)}
                  type="button"
                  className="dark:font-semibold phone:text-[1rem]"
               >
                  Approve
               </Button>
            </div>

            {errors.root && (
               <p className="text-sm text-error">{errors.root.message}</p>
            )}
         </div>

         <div className="rounded text-[1rem] whitespace-pre-wrap">
            {submittedTranscription.content === '' ? (
               <span className="text-muted-foreground">This page is blank</span>
            ) : (
               <TranscriptionText
                  className="font-serif leading-7"
                  content={submittedTranscription.content}
               />
            )}
         </div>

         {isApproveOpen && (
            <ApproveTranscriptionModal
               onApprove={handleApprove}
               busy={busy}
               onClose={() => setIsApproveOpen(false)}
               isPending={approveMutation.isPending}
            />
         )}

         {isRejectOpen && (
            <RejectTranscriptionModal
               onReject={handleReject}
               busy={busy}
               onClose={() => setIsRejectOpen(false)}
               isPending={rejectMutation.isPending}
            />
         )}
      </div>
   );
}

export default ReviewPanel;
