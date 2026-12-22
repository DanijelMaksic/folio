import { pgEnum } from 'drizzle-orm/pg-core';

export const globalRoleEnum = pgEnum('global_role', [
   'contributor',
   'editor',
   'admin',
]);

export const documentStatusEnum = pgEnum('document_status', [
   'processing',
   'ready',
   'failed',
]);

export const transcriptionStatusEnum = pgEnum('transcription_status', [
   'draft',
   'submitted',
   'approved',
   'rejected',
]);

export const roleRequestStatusEnum = pgEnum('role_request_status', [
   'pending',
   'approved',
   'rejected',
]);

export const categorySuggestionStatusEnum = pgEnum(
   'category_suggestion_status',
   ['pending', 'approved', 'rejected'],
);
