import { db } from '@/db/index.js';
import { documents } from '@/db/schema/documents.js';
import { pages } from '@/db/schema/pages.js';
import { transcriptions } from '@/db/schema/transcriptions.js';
import { roleRequests } from '@/db/schema/roleRequests.js';
import { getUserStats } from '@/lib/user-stats.js';
import { protectedProcedure, router } from '@/trpc/trpc.js';
import {
   dashboardOverviewSchema,
   isContributor,
   isEditor,
} from '@folio/shared';
import { and, desc, eq, ne, sql } from 'drizzle-orm';
import { TRPCError } from '@trpc/server';
import { documentVisibility } from '@/lib/document-visibility.js';
import { documentCardColumns } from '@/lib/document-card-columns.js';
import { categories } from '@/db/schema/categories.js';
import { user } from '@/db/schema/auth.js';

const RECENT_LIMIT = 5;

export const dashboardRouter = router({
   getOverview: protectedProcedure
      .output(dashboardOverviewSchema)
      .query(async ({ ctx }) => {
         const userId = ctx.user.id;
         const role = ctx.user.globalRole;

         if (!isContributor(role)) {
            throw new TRPCError({
               code: 'FORBIDDEN',
               message: 'Dashboard is for contributors and above',
            });
         }

         const [stats, recentDocs, rejected, queueCount, roleCount, drafts] =
            await Promise.all([
               getUserStats(userId),

               db
                  .select(documentCardColumns)
                  .from(documents)
                  .leftJoin(user, eq(user.id, documents.uploadedBy))
                  .leftJoin(categories, eq(categories.id, documents.categoryId))
                  .where(eq(documents.uploadedBy, userId))
                  .orderBy(desc(documents.updatedAt))
                  .limit(RECENT_LIMIT),

               db
                  .select({
                     id: transcriptions.id,
                     documentId: documents.id,
                     documentTitle: documents.title,
                     pageNumber: pages.pageNumber,
                     pageTitle: pages.title,
                     rejectionReason: transcriptions.rejectionReason,
                     updatedAt: transcriptions.updatedAt,
                  })
                  .from(transcriptions)
                  .innerJoin(pages, eq(pages.id, transcriptions.pageId))
                  .innerJoin(documents, eq(documents.id, pages.documentId))
                  .where(
                     and(
                        eq(transcriptions.userId, userId),
                        eq(transcriptions.status, 'rejected'),
                     ),
                  )
                  .orderBy(desc(transcriptions.updatedAt))
                  .limit(RECENT_LIMIT),

               // Editors can't review their own work, so exclude it from the count
               isEditor(role)
                  ? db
                       .select({ count: sql<number>`COUNT(*)::int` })
                       .from(transcriptions)
                       .where(
                          and(
                             eq(transcriptions.status, 'submitted'),
                             ne(transcriptions.userId, userId),
                          ),
                       )
                  : Promise.resolve(null),

               role === 'admin'
                  ? db
                       .select({ count: sql<number>`COUNT(*)::int` })
                       .from(roleRequests)
                       .where(eq(roleRequests.status, 'pending'))
                  : Promise.resolve(null),

               db
                  .select({
                     id: transcriptions.id,
                     documentId: documents.id,
                     documentTitle: documents.title,
                     imageUrl: pages.imageUrl,
                     pageNumber: pages.pageNumber,
                     updatedAt: transcriptions.updatedAt,
                  })
                  .from(transcriptions)
                  .innerJoin(pages, eq(pages.id, transcriptions.pageId))
                  .innerJoin(documents, eq(documents.id, pages.documentId))
                  .where(
                     and(
                        eq(transcriptions.userId, userId),
                        eq(transcriptions.status, 'draft'),
                        documentVisibility(ctx.user),
                     ),
                  )
                  .orderBy(desc(transcriptions.updatedAt))
                  .limit(3),
            ]);

         return {
            stats,
            recentDocuments: recentDocs.map((d) => ({
               ...d,
               createdAt: d.createdAt.toISOString(),
               updatedAt: d.updatedAt.toISOString(),
            })),
            rejectedTranscriptions: rejected.map((r) => ({
               ...r,
               updatedAt: r.updatedAt.toISOString(),
            })),
            reviewQueueCount: queueCount ? (queueCount[0]?.count ?? 0) : null,
            pendingRoleRequestCount: roleCount
               ? (roleCount[0]?.count ?? 0)
               : null,
            drafts: drafts.map((d) => ({
               ...d,
               updatedAt: d.updatedAt.toISOString(),
            })),
         };
      }),
});
