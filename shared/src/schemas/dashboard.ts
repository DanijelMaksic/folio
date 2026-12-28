import { z } from 'zod';
import { contributionStatsSchema } from './auth.js';

export const dashboardDocumentSchema = z.object({
   id: z.string(),
   title: z.string(),
   description: z.string().nullable(),
   uploadedBy: z.string(),
   collectionId: z.string().nullable(),
   status: z.enum(['processing', 'ready', 'failed']),
   createdAt: z.string(),
   updatedAt: z.string(),
   categoryId: z.string().nullable(),
   categoryName: z.string().nullable(),
   categorySlug: z.string().nullable(),
   uploaderName: z.string().nullable(),
   uploaderUsername: z.string().nullable(),
   coverImageUrl: z.string().nullable(),
   pageCount: z.number().int(),
   approvedCount: z.number().int(),
   needsReviewCount: z.number().int(),
});

export const dashboardRejectedSchema = z.object({
   id: z.string(),
   documentId: z.string(),
   documentTitle: z.string(),
   pageNumber: z.number().int(),
   pageTitle: z.string(),
   rejectionReason: z.string().nullable(),
   updatedAt: z.string(),
});

export const dashboardDraftSchema = z.object({
   id: z.string(),
   documentId: z.string(),
   documentTitle: z.string(),
   pageNumber: z.number().int(),
   updatedAt: z.string(),
   imageUrl: z.string().nullable(),
});

export const dashboardOverviewSchema = z.object({
   stats: contributionStatsSchema,
   recentDocuments: z.array(dashboardDocumentSchema),
   rejectedTranscriptions: z.array(dashboardRejectedSchema),
   reviewQueueCount: z.number().int().nullable(), // editors+ only
   pendingRoleRequestCount: z.number().int().nullable(), // admins only
   drafts: z.array(dashboardDraftSchema),
});

export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>;
