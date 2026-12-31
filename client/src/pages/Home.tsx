import HowItWorks from '@/components/home/HowItWorks';
import Hero from '../components/home/Hero';
import DocumentsNeedingHelp from '@/components/home/DocumentsNeedingHelp';
import FeaturedCollections from '@/components/home/FeaturedCollections';
import Stats from '@/components/home/Stats';
import Faq from '@/components/home/Faq';

function Home() {
   return (
      <div className="mx-auto flex flex-col items-center gap-32 phone:gap-20">
         <Hero />
         <HowItWorks />
         <DocumentsNeedingHelp />
         <FeaturedCollections />
         <Stats />
         <Faq />
      </div>
   );
}

export default Home;
