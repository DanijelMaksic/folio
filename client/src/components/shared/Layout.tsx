import BottomNav from '@/components/shared/BottomNav';
import Footer from '@/components/shared/Footer';
import Header from '@/components/shared/Header';
import ScrollToTop from '@/components/shared/ScrollToTop';
import { useViewerStore } from '@/store/useViewerStore';
import { Outlet, useLocation } from 'react-router-dom';

function Layout() {
   const focusMode = useViewerStore((s) => s.focusMode);
   const { pathname } = useLocation();
   const isDashboard =
      pathname === '/dashboard' || pathname.startsWith('/dashboard/');
   const fixedHeight = focusMode || isDashboard;

   return (
      <div
         className={
            fixedHeight
               ? 'flex h-dvh flex-col overflow-hidden'
               : 'flex min-h-screen flex-col'
         }
      >
         <ScrollToTop />
         {!focusMode && <Header />}
         <main
            className={`flex-1 ${fixedHeight ? 'min-h-0' : ''} ${focusMode ? '' : 'bg-secondary dark:bg-background'}`}
         >
            <Outlet />
         </main>
         {!fixedHeight && <Footer />}
         {!focusMode && <BottomNav />}
      </div>
   );
}

export default Layout;
