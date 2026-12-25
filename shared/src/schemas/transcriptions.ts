import { z } from 'zod';
import type { User } from './auth.js';

export const transcriptionSchema = z.object({
   id: z.string(),
   pageId: z.string(),
   userId: z.string().nullable(),
   content: z.string(),
   isBlank: z.boolean(),
   status: z.enum(['draft', 'submitted', 'approved', 'rejected']),
   rejectionReason: z.string().nullable(),
   createdAt: z.string(),
   updatedAt: z.string(),
});

export const updateTranscriptionSchema = z.object({
   id: z.string(),
   content: z.string().min(1, 'Transcription content cannot be empty'),
   isBlank: z.boolean(),
});

export const transcriptionRevisionSchema = z.object({
   id: z.string(),
   transcriptionId: z.string(),
   content: z.string(),
   savedAt: z.string(),
   isBlank: z.boolean(),
});

export const transcriptionContentSchema = z.object({
   transcriptionId: z.string(),
   content: z.string(),
   isBlank: z.boolean(),
});

export const submittedByPageSchema = z.object({
   pageId: z.string(),
   userId: z.string(),
});

export const approveSchema = z.object({
   transcriptionId: z.string(),
});

export const rejectSchema = z.object({
   transcriptionId: z.string(),
   reason: z
      .string()
      .min(1, 'Reason is required.')
      .max(1000, 'Reason cannot be longer than 1000 characters'),
});

export const listQueueSchema = z.object({
   sort: z.enum(['oldest', 'newest']).default('oldest'),
   limit: z.number().int().min(1).max(50).optional(),
});

export const queueItemSchema = z.object({
   id: z.string(),
   pageId: z.string(),
   pageNumber: z.number(),
   documentId: z.string(),
   documentTitle: z.string(),
   contributorUsername: z.string().nullable(),
   status: z.enum(['submitted']),
   updatedAt: z.string(),
});

export const DocumentIdSchema = z.string();
export const queueResponseSchema = z.array(queueItemSchema);

export type Transcription = z.infer<typeof transcriptionSchema>;
export type SubmittedTranscription = Transcription & { user: User | null };
export type SubmitTranscriptionInput = z.infer<
   typeof transcriptionContentSchema
>;
export type SubmittedByPageSchema = z.infer<typeof submittedByPageSchema>;
export type UpdateTranscriptionInput = z.infer<
   typeof updateTranscriptionSchema
>;
export type TranscriptionRevision = z.infer<typeof transcriptionRevisionSchema>;
export type QueueItem = z.infer<typeof queueItemSchema>;
export type QueueResponse = z.infer<typeof queueResponseSchema>;
export type ApproveInput = z.infer<typeof approveSchema>;
export type RejectInput = z.infer<typeof rejectSchema>;
