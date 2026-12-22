import { z } from 'zod';

export const SUGGESTION_REASON_MAX = 300;
export const MAX_PENDING_SUGGESTIONS = 3;

export const categoryNameSchema = z.string().trim().min(2).max(40);

export const createCategorySchema = z.object({ name: categoryNameSchema });

export const updateCategorySchema = z.object({
   id: z.string(),
   name: categoryNameSchema,
});

export const deleteCategorySchema = z.object({ id: z.string() });

export const suggestCategorySchema = z.object({
   name: categoryNameSchema,
   reason: z.string().trim().max(SUGGESTION_REASON_MAX).optional(),
});

export const approveSuggestionSchema = z.object({
   id: z.string(),
   name: categoryNameSchema.optional(), // rename on approval
});

export const rejectSuggestionSchema = z.object({
   id: z.string(),
   reason: z.string().trim().max(SUGGESTION_REASON_MAX).optional(),
});

export const dismissSuggestionSchema = z.object({ id: z.string() });

export const approveSuggestionFormSchema = z.object({
   name: categoryNameSchema,
});

export const rejectSuggestionFormSchema = z.object({
   reason: z.string().trim().max(SUGGESTION_REASON_MAX),
});

export type ApproveSuggestionFormInput = z.infer<
   typeof approveSuggestionFormSchema
>;
export type RejectSuggestionFormInput = z.infer<
   typeof rejectSuggestionFormSchema
>;
export type SuggestCategoryInput = z.infer<typeof suggestCategorySchema>;
