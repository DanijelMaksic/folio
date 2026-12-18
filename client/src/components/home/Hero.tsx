import { Link } from 'react-router-dom';

function Hero() {
   return (
      <section className="max-w-5xl flex flex-col gap-6 mb-46 text-center items-center">
         <h1 className="text-5xl mt-40 font-semibold">
            Read and transcribe historical documents
         </h1>

         <p className="text-muted-foreground text-xl px-24">
            Join a community of volunteers transcribing historical documents, so
            anyone can read, search and discover them.
         </p>

         <div className="flex items-center gap-5 mt-8">
            <Link
               to="/documents"
               className="bg-primary text-lg px-4 py-[0.6rem] dark:font-medium rounded-md text-primary-foreground hover:bg-primary/80 transition"
            >
               Browse documents
            </Link>
            <Link
               to="sign-in"
               className="border-2 border-stone-400 dark:border-stone-600 text-lg px-4 py-2 rounded-md hover:border-primary! transition hover:text-primary-hover dark:hover:text-primary"
            >
               Sign in
            </Link>
         </div>
      </section>
   );
}

export default Hero;
