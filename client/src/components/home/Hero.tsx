import { Link } from 'react-router-dom';
import { useSession } from '@/lib/auth-client';
import HERO_IMAGE from '@/assets/hero.jpg';

function Hero() {
   const { data: session } = useSession();

   return (
      <section className="relative isolate w-full overflow-hidden">
         <img
            src={HERO_IMAGE}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 size-full object-cover grayscale"
         />
         <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-teal-950/80 dark:bg-teal-950/82"
         />

         <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-6 px-6 py-44 text-center text-shadow-lg phone:min-h-[85svh] phone:px-4 phone:py-12">
            {' '}
            <h1 className="font-serif text-5xl phone:text-3xl font-semibold text-white">
               Read and transcribe historical documents
            </h1>
            <p className="max-w-2xl text-xl phone:text-[1rem] text-stone-200">
               Join a community of volunteers transcribing historical documents,
               so anyone can read, search and discover them.
            </p>
            <div className="mt-8 flex items-center gap-5 phone:flex-col">
               <Link
                  to="/documents"
                  className="rounded-md bg-white px-4 py-[0.6rem] text-lg font-medium text-teal-900 transition hover:bg-stone-200"
               >
                  Browse documents
               </Link>

               {!session && (
                  <Link
                     to="/sign-in"
                     state={{ card: 'sign-up' }}
                     className="rounded-md border-2 border-teal-200 bg-teal-950/60 px-4 py-2 text-lg font-medium text-white backdrop-blur-sm transition hover:bg-teal-200 hover:text-teal-900"
                  >
                     Create an account
                  </Link>
               )}
            </div>
         </div>
      </section>
   );
}

export default Hero;
