import { trpc } from '@/lib/trpc';

function Stats() {
   const { data } = trpc.stats.getPublic.useQuery();

   if (!data) return null;

   const items = [
      { label: 'Pages transcribed', value: data.pages },
      { label: 'Documents completed', value: data.documents },
      { label: 'Contributors', value: data.contributors },
   ];

   return (
      <section aria-label="Project statistics" className="px-20">
         <dl className="grid grid-cols-3 gap-8 border-y py-8 text-center">
            {items.map((item) => (
               <div key={item.label} className="flex flex-col-reverse gap-1">
                  <dt className="text-sm text-muted-foreground">
                     {item.label}
                  </dt>
                  <dd className="font-serif text-4xl text-primary">
                     {item.value.toLocaleString('en')}
                  </dd>
               </div>
            ))}
         </dl>
      </section>
   );
}

export default Stats;
