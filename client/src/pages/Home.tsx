import HowItWorks from '@/components/home/HowItWorks';
import Hero from '../components/home/Hero';
import DocumentsNeedingHelp from '@/components/home/DocumentsNeedingHelp';
import FeaturedCollections from '@/components/home/FeaturedCollections';

function Home() {
   return (
      <div className="mx-auto flex flex-col items-center gap-26">
         <Hero />
         <HowItWorks />
         <DocumentsNeedingHelp />
         <FeaturedCollections />
      </div>
   );
}

export default Home;
