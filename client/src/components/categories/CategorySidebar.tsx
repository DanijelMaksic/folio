import { CategorySidebarSkeleton } from '@/components/shared/Skeletons';
import { trpc } from '@/lib/trpc';
import { cn } from '@/lib/utils';
import { useState } from 'react';

type Props = {
   value: string; // slug, '' = all
   onChange: (slug: string) => void;
};

const TAG_STYLES = {
   on: 'bg-primary text-primary-foreground border-primary',
   off: 'bg-background border-border hover:border-primary transition',
};

export default function CategorySidebar({ value, onChange }: Props) {
   const { data: categories = [], isLoading } = trpc.categories.list.useQuery(
      undefined,
      {
         staleTime: 60_000,
      },
   );

   const [animateIn] = useState(isLoading);

   if (isLoading) return <CategorySidebarSkeleton />;

   return (
      <aside
         className={`sticky tablet:static lg:top-24 lg:self-start tablet-sm:hidden  ${animateIn ? 'page-enter' : ''}`}
      >
         <div className="flex flex-wrap tablet:justify-center gap-x-2 gap-y-4">
            {categories.map((c) => (
               <button
                  key={c.id}
                  type="button"
                  aria-pressed={value === c.slug}
                  onClick={() => onChange(value === c.slug ? '' : c.slug)}
                  className={cn(
                     'rounded-full border px-3 py-1 text-sm',
                     value === c.slug ? TAG_STYLES.on : TAG_STYLES.off,
                  )}
               >
                  {c.name}
               </button>
            ))}
         </div>
      </aside>
   );
}
