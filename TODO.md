## Things to add

- New E2E and unit tests
- Border color follows the cursor (cursor has primary color radius on hover)

## Things to fix

- Fix E2E tests
- When admin promotes someone, and that someone changes username, in audit log the old username is displayed and leads to 404 page
- When adding category that already exists, unfriendly UX error appears
- Disable filters when there is just one doc/col
- Eye button on password field disappears when clicking away
- Note error style in dark mode
- Pre-focus OTP field
- Make icons for sort and filter clickable as labels which point to dropdown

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
