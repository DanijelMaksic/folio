function Home() {
   return (
      <div className="flex flex-col items-center justify-center">
         <h1 className="text-2xl my-24">
            Welcome to{' '}
            <span className="font-semibold font-logo tracking-wide text-primary">
               FOLIO
            </span>
         </h1>

         <p className="text-muted-foreground text-lg">
            The app is currently under development
         </p>
      </div>
   );
}

export default Home;
