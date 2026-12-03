## Things to add

- Home page (general info, FAQ)
- Contributor being able to suggest a category
- New E2E tests
- Modal for deleting notes
- "Needs review" page count
- Border color follows the cursor (cursor has primary color radius on hover)
- Add filtering by 'not started'
- Refactor upload and create into modals

## Things to fix

- Fix E2E tests
- When admin promotes someone, and that someone changes username, in audit log the old username is displayed and leads to 404 page
- When navigating, scroll position is saved

## Things to refactor

- Make empty space smaller beneath heading in approved transcription (and preview)
- User widget in role management
- In `CategorySettings.tsx`, use `DeleteModal.tsx` instead of custom dialog, also add DialogDescription to `DeleteModal.tsx`
