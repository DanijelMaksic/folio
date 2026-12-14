export function ClearFilters({ onClear }: { onClear: () => void }) {
   return (
      <button
         type="button"
         onClick={onClear}
         className="text-primary underline underline-offset-4 hover:text-primary-hover transition"
      >
         Clear all filters
      </button>
   );
}
