import { z } from 'zod';

export const createCollectionSchema = z.object({
   title: z
      .string()
      .trim()
      .min(1, 'Title is required')
      .max(225, 'Title cannot be longer than 225 characters'),
   description: z
      .string()
      .max(1000, 'Description cannot be longer than 1000 characters')
      .optional(),
   categoryId: z.string().nullable().optional(),
});

export const listCollectionsSchema = z.object({
   page: z.number().int().min(1).default(1),
   limit: z.number().int().min(1).max(100).default(20),
   search: z.string().optional(),
   status: z
      .enum(['all-collections', 'completed', 'in-progress', 'not-started'])
      .optional(),
   sort: z
      .enum([
         'newest',
         'oldest',
         'title-asc',
         'most-completed',
         'least-completed',
      ])
      .default('newest'),
   userId: z.string().optional(),
   categoryId: z.string().nullable().optional(),
   categorySlug: z.string().optional(),
});

export const updateCollectionSchema = createCollectionSchema.partial().extend({
   id: z.string(),
   collectionId: z.string().nullable().optional(),
   isFeatured: z.boolean().nullable().optional(),
});

export const collectionSchema = z.object({
   id: z.string(),
   title: z.string(),
   description: z.string().nullable().optional(),
   createdBy: z.string(),
   creatorName: z.string().nullable().optional(),
   creatorUsername: z.string().nullable().optional(),
   categoryName: z.string().nullable().optional(),
   categorySlug: z.string().nullable().optional(),
   createdAt: z.string(),
   coverImageUrl: z.string().nullable().optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;
export type ListCollectionInput = z.infer<typeof listCollectionsSchema>;
export type Collection = z.infer<typeof collectionSchema>;
