import HowItWorks from '@/components/home/HowItWorks';
import Hero from '../components/home/Hero';
import DocumentsNeedingHelp from '@/components/home/DocumentsNeedingHelp';

function Home() {
   return (
      <div className="max-w-5xl mx-auto flex flex-col items-center gap-16">
         <Hero />
         <HowItWorks />
         <DocumentsNeedingHelp />
      </div>
   );
}

export default Home;
