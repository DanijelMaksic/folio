## Things to add

- Contributor being able to suggest a category
- New E2E and unit tests
- "Needs review" page count
- Border color follows the cursor (cursor has primary color radius on hover)
- Warning modal when user tries to navigate away from transcription panel
- Sorting categories by most docs and most cols (in `CategorySettings.tsx`)
- OAuth (Google)
- Sort revision history by newest and oldest
- Add rejected role request message to dashboard
- Save current transcription progress in `localStorage`

## Things to fix

- Fix E2E tests
- When admin promotes someone, and that someone changes username, in audit log the old username is displayed and leads to 404 page
- When adding category that already exists, unfriendly UX error appears
- Disable filters when there is just one doc/col
- Eye button on password field disappears when clicking away
- Note error style in dark mode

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
