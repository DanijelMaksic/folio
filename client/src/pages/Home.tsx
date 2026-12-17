import HowItWorks from '@/components/home/HowItWorks';
import Hero from '../components/home/Hero';

function Home() {
   return (
      <div className="max-w-5xl mx-auto flex flex-col items-center">
         <Hero />
         <HowItWorks />
      </div>
   );
}

export default Home;
