import { router, publicProcedure } from '@/trpc/trpc.js';
import { db } from '@/db/index.js';
import { and, count, countDistinct, eq, sql } from 'drizzle-orm';
import { documents } from '@/db/schema/documents.js';
import { documentVisibility } from '@/lib/document-visibility.js';
import { transcriptions } from '@/db/schema/transcriptions.js';
import { pages } from '@/db/schema/pages.js';

export const statsRouter = router({
   getPublic: publicProcedure.query(async ({ ctx }) => {
      const visible = and(
         eq(documents.status, 'ready'),
         documentVisibility(ctx.user),
      );
      const approved = and(
         eq(transcriptions.pageId, pages.id),
         eq(transcriptions.status, 'approved'),
      );

      const [totals] = await db
         .select({
            pages: countDistinct(transcriptions.pageId),
            contributors: countDistinct(transcriptions.userId), // CONFIRM author column
         })
         .from(transcriptions)
         .innerJoin(pages, approved)
         .innerJoin(documents, eq(pages.documentId, documents.id))
         .where(visible);

      const completed = db
         .select({ id: documents.id })
         .from(documents)
         .innerJoin(pages, eq(pages.documentId, documents.id))
         .leftJoin(transcriptions, approved)
         .where(visible)
         .groupBy(documents.id)
         .having(
            sql`count(distinct ${transcriptions.pageId}) = count(distinct ${pages.id})`,
         )
         .as('completed');

      const [done] = await db.select({ documents: count() }).from(completed);

      return { ...totals, documents: done.documents };
   }),
});
