const STEPS = [
   {
      title: 'Pick a page',
      text: 'Browse documents and collections, and choose a page that needs transcribing.',
   },
   {
      title: 'Transcribe it',
      text: 'Type what you see next to the image. Save a draft and come back any time.',
   },
   {
      title: 'Get it reviewed',
      text: 'An editor checks your submission. Once approved, it becomes the page’s transcription.',
   },
];

function HowItWorks() {
   return (
      <section
         aria-labelledby="how-it-works"
         className="max-w-5xl px-16 phone:px-12 py-12 bg-background dark:bg-muted dark:shadow-none rounded-md phone:rounded-none shadow-lg"
      >
         <h2 id="how-it-works" className="font-serif text-3xl font-semibold">
            How the process works
         </h2>

         <ol className="mt-8 grid gap-14 md:grid-cols-3">
            {STEPS.map((step, i) => (
               <li key={step.title} className="border-t pt-4">
                  <span
                     aria-hidden="true"
                     className="font-serif text-4xl text-primary"
                  >
                     {i + 1}
                  </span>
                  <h3 className="mt-2 font-semibold text-xl">{step.title}</h3>
                  <p className="mt-1 max-w-prose text-[1rem] text-muted-foreground">
                     {step.text}
                  </p>
               </li>
            ))}
         </ol>
      </section>
   );
}

export default HowItWorks;
