## Things to add

- Home page (general info, FAQ)
- Contributor being able to suggest a category
- New E2E and unit tests
- Modal for deleting notes
- "Needs review" page count
- Border color follows the cursor (cursor has primary color radius on hover)
- "[number] per page" button for showing more results (12 or 24)
- Warning modal when user tries to navigate away from transcription panel
- "Add documents" button in `CollectionDetails.tsx`
- Sorting categories by most docs and most cols (in `CategorySettings.tsx`)

## Things to fix

- Fix E2E tests
- When admin promotes someone, and that someone changes username, in audit log the old username is displayed and leads to 404 page
- When navigating, scroll position is saved
- Remove border from modals in dark mode
- Tooltip styles are inverted (dark mode styles are in light mode)
- Error message styles in dark mode
- When adding category that already exists, unfriendly UX error appears

## Things to refactor

- Make empty space smaller beneath heading in approved transcription (and preview)
- User widget in role management
- In `CategorySettings.tsx`, use `DeleteModal.tsx` instead of custom dialog, also add DialogDescription to `DeleteModal.tsx`
- Refactor filters (by date) in separate component
- Move from rawSort and handleSetSort to using `sort` from `useListParams`
- Refactor sorting into separate component
- Potentially refactor "No data" placeholder inte separate component (like in `RecentDocuments.tsx`)
