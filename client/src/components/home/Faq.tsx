import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const FAQS = [
   {
      question: 'Do I need an account?',
      answer:
         'You can browse documents without one. To transcribe, save drafts or add notes, you need to sign in.',
   },
   {
      question: 'What happens after I submit a transcription?',
      answer:
         'An editor reviews it. If it’s approved, it becomes the page’s transcription. If it’s rejected, you can edit it and submit it again.',
   },
   {
      question: 'What if I can’t read a word?',
      answer:
         'Mark it as illegible instead of guessing. The Guide explains how.',
   },
   {
      question: 'Can I improve an approved transcription?',
      answer:
         'Yes. Submit a correction and an editor will review it. Earlier versions stay in the history.',
   },
   {
      question: 'Can I upload my own documents?',
      answer:
         'Yes. Sign in, upload your pages and they can then be transcribed.',
   },
];

function Faq() {
   return (
      <section aria-labelledby="faq" className="mb-32 phone:mx-4">
         <h2 id="faq" className="font-serif text-3xl font-semibold">
            Frequently asked questions
         </h2>

         <div className="mt-8 divide-y border-y w-xl phone-lg:w-md phone:w-full">
            {FAQS.map((faq) => (
               <details
                  key={faq.question}
                  className="group [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-clip details-content:transition-[height,content-visibility] details-content:transition-discrete details-content:duration-300 open:details-content:h-auto motion-reduce:details-content:transition-none"
               >
                  <summary className="flex cursor-default list-none items-center justify-between gap-4 py-4 font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                     {faq.question}
                     <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pb-4 text-muted-foreground">{faq.answer}</p>
               </details>
            ))}
         </div>

         <p className="mt-4 text-[1rem] text-muted-foreground">
            More in the{' '}
            <Link
               to="/guide"
               className="font-semibold text-primary underline-offset-4 hover:underline"
            >
               Guide
            </Link>
            .
         </p>
      </section>
   );
}

export default Faq;
