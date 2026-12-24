import { count, desc, eq, type SQL } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '@/db/index.js';
import { user } from '@/db/schema/auth.js';
import { documents } from '@/db/schema/documents.js';
import { pages } from '@/db/schema/pages.js';
import { versions } from '@/db/schema/versions.js';

const PAGE_SIZE = 10;

export async function getActivity(where: SQL | undefined, page: number) {
   const author = alias(user, 'author');
   const reviewer = alias(user, 'reviewer');

   const [items, [total]] = await Promise.all([
      db
         .select({
            id: versions.id,
            approvedAt: versions.approvedAt,
            authorUsername: author.username,
            authorName: author.name,
            reviewerUsername: reviewer.username,
            reviewerName: reviewer.name,
            documentId: documents.id,
            documentTitle: documents.title,
            pageNumber: pages.pageNumber,
            pageTitle: pages.title,
         })
         .from(versions)
         .innerJoin(pages, eq(versions.pageId, pages.id))
         .innerJoin(documents, eq(pages.documentId, documents.id))
         .leftJoin(author, eq(versions.userId, author.id))
         .leftJoin(reviewer, eq(versions.approvedBy, reviewer.id))
         .where(where)
         .orderBy(desc(versions.approvedAt), desc(versions.id))
         .limit(PAGE_SIZE)
         .offset((page - 1) * PAGE_SIZE),
      db
         .select({ value: count() })
         .from(versions)
         .innerJoin(pages, eq(versions.pageId, pages.id))
         .innerJoin(documents, eq(pages.documentId, documents.id))
         .where(where),
   ]);

   return {
      items,
      totalCount: total.value,
      totalPages: Math.ceil(total.value / PAGE_SIZE),
   };
}
