import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './lib/auth-client';
import VerifyOtp from '@/pages/VerifyOtp';
import Documents from '@/pages/Documents';
import DocumentPages from '@/pages/DocumentPages';
import ReviewQueue from '@/pages/ReviewQueue';
import Layout from '@/components/shared/Layout';
import Home from '@/pages/Home';
import PageNotFound from '@/pages/PageNotFound';
import Collections from '@/pages/Collections';
import CollectionDetails from '@/pages/CollectionDetails';
import PageDetails from '@/pages/PageDetails';
import ReviewPage from '@/pages/ReviewPage';
import Dashboard from '@/pages/Dashboard';
import UserPage from '@/pages/UserPage';
import Settings from '@/pages/Settings';
import RoleManagementPage from '@/pages/RoleManagementPage';
import CategorySettings from '@/components/categories/CategorySettings';
import { AuthenticationPage } from '@/pages/AuthenticatonPage';
import { ResetPassword } from '@/components/ResetPassword';
import Guide from '@/pages/Guide';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
   const { data: session, isPending } = useSession();
   if (isPending) return <p>Loading...</p>;
   if (!session) return <Navigate to="/sign-in" replace />;
   return <>{children}</>;
}

export default function App() {
   return (
      <BrowserRouter>
         <Routes>
            <Route path="/sign-in" element={<AuthenticationPage />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route element={<Layout />}>
               <Route path="/" element={<Home />} />

               <Route path="/verify-otp" element={<VerifyOtp />} />

               <Route path="/documents" element={<Documents />} />

               <Route path="/documents/:id" element={<DocumentPages />} />
               <Route
                  path="/documents/:id/pages/:pageNumber"
                  element={<PageDetails />}
               />

               <Route path="/collections" element={<Collections />} />

               <Route path="/collections/:id" element={<CollectionDetails />} />

               <Route path="/guide" element={<Guide />} />

               <Route
                  path="/review"
                  element={
                     <ProtectedRoute>
                        <ReviewQueue />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/review/:id/pages/:pageNumber"
                  element={
                     <ProtectedRoute>
                        <ReviewPage />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/settings"
                  element={
                     <ProtectedRoute>
                        <Settings />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/dashboard"
                  element={
                     <ProtectedRoute>
                        <Dashboard />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/role-management"
                  element={
                     <ProtectedRoute>
                        <RoleManagementPage />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/category-settings"
                  element={
                     <ProtectedRoute>
                        <CategorySettings />
                     </ProtectedRoute>
                  }
               />

               <Route path="/users/:username" element={<UserPage />} />

               <Route path="*" element={<PageNotFound />} />
            </Route>
         </Routes>
      </BrowserRouter>
   );
}
