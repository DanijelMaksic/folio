import { trpc } from '@/lib/trpc';

function Stats() {
   const { data } = trpc.stats.getPublic.useQuery();

   if (!data) return null;

   const items = [
      {
         label: data.pages === 1 ? 'Page transcribed' : 'Pages transcribed',
         value: data.pages,
      },
      {
         label:
            data.documents === 1 ? 'Document completed' : 'Documents completed',
         value: data.documents,
      },
      {
         label: data.contributors === 1 ? 'Contributor' : 'Contributors',
         value: data.contributors,
      },
   ];

   return (
      <section aria-label="Project statistics" className="w-full">
         <dl className="flex phone:flex-col items-center justify-center gap-24 phone-lg:gap-16 bg-background dark:bg-muted shadow-sm py-8 text-center">
            {items.map((item) => (
               <div key={item.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-[1rem] text-muted-foreground">
                     {item.label}
                  </dt>
                  <dd className="font-serif text-5xl text-primary">
                     {item.value.toLocaleString('en')}
                  </dd>
               </div>
            ))}
         </dl>
      </section>
   );
}

export default Stats;
