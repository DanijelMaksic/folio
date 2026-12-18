import { Link } from 'react-router-dom';

function Hero() {
   return (
      <section className="max-w-5xl flex flex-col gap-6 mb-46 items-center">
         <h1 className="text-5xl mt-40 font-semibold">
            Welcome to{' '}
            <span className="font-semibold font-logo tracking-wide text-primary">
               FOLIO
            </span>
         </h1>

         <p className="text-muted-foreground text-lg text-center px-24">
            Lorem ipsum, dolor sit amet consectetur adipisicing elit. Nisi,
            impedit maxime. Consectetur, adipisci maiores alias eum labore
            ducimus tempora repellendus harum, iure corrupti recusandae ullam
            officiis! Maxime similique impedit quis.
         </p>

         <div className="flex items-center gap-5 mt-8">
            <Link
               to="/documents"
               className="bg-primary text-lg px-4 py-2 rounded-md text-primary-foreground hover:bg-primary/80 transition"
            >
               Browse documents
            </Link>
            <Link
               to="sign-in"
               className="border-2 border-stone-400 dark:border-stone-600 text-lg px-4 py-2 rounded-md hover:border-primary! transition hover:text-teal-900 dark:hover:text-primary"
            >
               Sign in
            </Link>
         </div>
      </section>
   );
}

export default Hero;
