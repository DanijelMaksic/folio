import { sql } from 'drizzle-orm';
import { user } from '@/db/schema/auth.js';
import { categories } from '@/db/schema/categories.js'; // CONFIRM path
import { documents } from '@/db/schema/documents.js';
import { pages } from '@/db/schema/pages.js';
import { transcriptions } from '@/db/schema/transcriptions.js';

export const pageCountSql = sql<number>`(
   SELECT COUNT(*) FROM ${pages} WHERE ${pages.documentId} = ${documents.id}
)`;

export const transcribedCountSql = sql<number>`(
   SELECT COUNT(*) FROM ${pages} p
   WHERE p.document_id = ${documents.id}
   AND EXISTS (
      SELECT 1 FROM ${transcriptions} t
      WHERE t.page_id = p.id AND t.status = 'approved'
   )
)`;

export const needsReviewCountSql = sql<number>`(
   SELECT COUNT(*) FROM ${pages} p
   WHERE p.document_id = ${documents.id}
   AND EXISTS (
      SELECT 1 FROM ${transcriptions} t
      WHERE t.page_id = p.id AND t.status = 'submitted'
   )
   AND NOT EXISTS (
      SELECT 1 FROM ${transcriptions} t
      WHERE t.page_id = p.id AND t.status = 'approved'
   )
)`;

// needs left joins on user and categories
export const documentCardColumns = {
   id: documents.id,
   title: documents.title,
   description: documents.description,
   uploadedBy: documents.uploadedBy,
   collectionId: documents.collectionId,
   status: documents.status,
   createdAt: documents.createdAt,
   updatedAt: documents.updatedAt,
   categoryId: documents.categoryId,
   categoryName: categories.name,
   categorySlug: categories.slug,
   uploaderName: user.name,
   uploaderUsername: user.username,
   coverImageUrl: sql<string | null>`(
      SELECT image_url FROM document_pages
      WHERE document_id = ${documents.id}
      AND page_number = 1
      LIMIT 1
   )`,
   pageCount: pageCountSql.mapWith(Number),
   approvedCount: transcribedCountSql.mapWith(Number),
   needsReviewCount: needsReviewCountSql.mapWith(Number),
};
