import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpenText, TextAlignStart } from 'lucide-react';
import { GUIDELINES_PAGES } from '@/components/documents/GuidelinesPages';
import GuideToolbar from '@/components/shared/GuideToolbar';

function Guide() {
   const [searchParams, setSearchParams] = useSearchParams();
   const articleRef = useRef<HTMLElement>(null);

   const rawGuide = searchParams.get('guide');
   const currentPage =
      GUIDELINES_PAGES.find((p) => p.id === rawGuide) ?? GUIDELINES_PAGES[0];

   const [active, setActive] = useState(currentPage.sections[0].id);

   // Re-attach the scroll spy whenever the page changes
   useEffect(() => {
      setActive(currentPage.sections[0].id);

      const obs = new IntersectionObserver(
         (entries) => {
            const visible = entries.find((e) => e.isIntersecting);
            if (visible) setActive(visible.target.id);
         },
         { rootMargin: '-80px 0px -70% 0px' },
      );

      currentPage.sections.forEach((s) => {
         const el = document.getElementById(s.id);
         if (el) obs.observe(el);
      });

      return () => obs.disconnect();
   }, [currentPage]);

   useEffect(() => {
      window.scrollTo(0, 0);
   }, [rawGuide]);

   const goToPage = (id: string) => {
      setSearchParams(
         (prev) => {
            const next = new URLSearchParams(prev);
            if (id === GUIDELINES_PAGES[0].id) next.delete('guide');
            else next.set('guide', id);
            return next;
         },
         { replace: true },
      );
      articleRef.current?.scrollIntoView({ block: 'start' });
   };

   const goToSection = (id: string) => {
      setActive(id);
      document
         .getElementById(id)
         ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
   };

   return (
      <div>
         <GuideToolbar
            currentPage={currentPage}
            active={active}
            onSelectPage={goToPage}
            onSelectSection={goToSection}
         />

         <div className="mx-20 tablet:mx-8 phone:mx-4 mt-12 tablet:mt-8 phone:mt-6 mb-18 grid grid-cols-[13rem_1fr_13rem] gap-10 tablet:grid-cols-[1fr_3fr] tablet-sm:grid-cols-1">
            {/* Left: guide GUIDELINES_PAGES */}
            <nav
               aria-label="Guidelines"
               className="sticky top-24 self-start tablet-sm:hidden"
            >
               <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
                  <BookOpenText size={16} />
                  <p className="text-sm font-semibold uppercase tracking-wide">
                     Instructions
                  </p>
               </div>

               <ul className="space-y-1">
                  {GUIDELINES_PAGES.map((p) => (
                     <li key={p.id}>
                        <button
                           type="button"
                           onClick={() => goToPage(p.id)}
                           aria-current={
                              currentPage.id === p.id ? 'page' : undefined
                           }
                           className={`w-full rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                              currentPage.id === p.id
                                 ? 'bg-white/70 dark:bg-accent font-medium shadow-xs text-primary'
                                 : 'text-muted-foreground hover:bg-white/70 dark:hover:bg-accent hover:text-foreground'
                           }`}
                        >
                           {p.title}
                        </button>
                     </li>
                  ))}
               </ul>
            </nav>

            {/* Center: article */}
            <article
               ref={articleRef}
               className="scroll-mt-24 pr-4 tablet-sm:pr-0 space-y-10 text-[1rem] leading-7"
            >
               <div className="flex flex-col gap-4">
                  <h1 className="text-2xl font-semibold">
                     {currentPage.title}
                  </h1>
                  <p className="text-muted-foreground mr-62 laptop-sm:mr-32 phone-lg:mr-0">
                     {currentPage.description}
                  </p>
               </div>

               {currentPage.sections.map((s) => (
                  <section key={s.id} className="space-y-3">
                     <h2
                        id={s.id}
                        className="scroll-mt-24 text-xl font-semibold"
                     >
                        {s.title}
                     </h2>
                     {s.content}
                  </section>
               ))}
            </article>

            {/* Right: sections of the current page */}
            <nav
               aria-label="On this page"
               className="sticky top-24 self-start tablet:hidden"
            >
               <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
                  <TextAlignStart size={16} />
                  <p className="text-sm font-semibold uppercase tracking-wide">
                     On this page
                  </p>
               </div>
               <ul className="space-y-1">
                  {currentPage.sections.map((s) => (
                     <li key={s.id}>
                        <button
                           type="button"
                           onClick={() => goToSection(s.id)}
                           aria-current={active === s.id ? 'true' : undefined}
                           className={`w-full border-l-2 py-1 pl-3 text-left text-sm transition-colors ${
                              active === s.id
                                 ? 'border-primary font-medium text-primary'
                                 : 'border-transparent text-muted-foreground hover:text-foreground'
                           }`}
                        >
                           {s.title}
                        </button>
                     </li>
                  ))}
               </ul>
            </nav>
         </div>
      </div>
   );
}

export default Guide;
