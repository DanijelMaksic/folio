## Things to add

- New E2E and unit tests
- Border color follows the cursor (cursor has primary color radius on hover)
- Upload a doc, or create a col from dashboard
- Add number of used filters on filter button (phone)

## Things to fix

- Fix E2E tests
- By default, review queue and role requests should be sorted by oldest
- When signin in via OTP, verify page turns to light mode
- Upon approving a transcription, remove the review page from browser history
- Admin should be able to feature only the completed collections

## Things to refactor

- In `CategorySettings.tsx`, use `DeleteModal.tsx` instead of custom dialog, also add DialogDescription to `DeleteModal.tsx`
- Refactor filters (by date) in separate component
- Move from rawSort and handleSetSort to using `sort` from `useListParams`
- Refactor sorting into separate component
- Potentially refactor "No data" placeholder inte separate component (like in `RecentDocuments.tsx`)
- Move all PAGE_SIZE vars to a central separate file
- Tailwind utility for `text-[1rem]`
- In zod schemas, refactor duplicate fields
- Switch tooltips to aria labels in some places
- Abstract the repeated SQL queries (such as in `collections.ts` router)
- Add line-clamp-x where manual title slicing is used
- Change all isPending var names to isLoading, or the other way around
- Use inferred types instead of custom zod schema (like for Document)
- Sign out button logic can be refactored into `useSignOut` hook since the logic is located in two places: `DashboardLayout.tsx` and `Nav.tsx`
