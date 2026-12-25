import {
   BrowserRouter,
   Navigate,
   Route,
   Routes,
   useLocation,
} from 'react-router-dom';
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
import CategorySettings from '@/components/categories/CategorySettings';
import { AuthenticationPage } from '@/pages/AuthenticatonPage';
import { ResetPassword } from '@/components/ResetPassword';
import Guide from '@/pages/Guide';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { isEditor } from '@shared';
import RoleManagement from '@/components/role-management/RoleManagement';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
   const { data: session, isPending } = useSession();
   if (isPending) return <p>Loading...</p>;
   if (!session) return <Navigate to="/sign-in" replace />;
   return <>{children}</>;
}

function RoleRoute({
   allow,
   children,
}: {
   allow: 'editor' | 'admin';
   children: React.ReactNode;
}) {
   const { data: session, isPending } = useSession();
   if (isPending) return <p>Loading...</p>;

   const role = session?.user.globalRole;
   const allowed =
      allow === 'admin' ? role === 'admin' : !!role && isEditor(role);

   return allowed ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

function Redirect({ to }: { to: string }) {
   const { search } = useLocation();
   return <Navigate to={{ pathname: to, search }} replace />;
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
                  path="/review/:id/pages/:pageNumber"
                  element={
                     <ProtectedRoute>
                        <ReviewPage />
                     </ProtectedRoute>
                  }
               />

               <Route
                  path="/dashboard"
                  element={
                     <ProtectedRoute>
                        <DashboardLayout />
                     </ProtectedRoute>
                  }
               >
                  <Route index element={<Dashboard />} />
                  <Route path="settings" element={<Settings />} />
                  <Route
                     path="review"
                     element={
                        <RoleRoute allow="editor">
                           <ReviewQueue />
                        </RoleRoute>
                     }
                  />
                  <Route
                     path="categories"
                     element={
                        <RoleRoute allow="editor">
                           <CategorySettings />
                        </RoleRoute>
                     }
                  />
                  <Route
                     path="roles"
                     element={
                        <RoleRoute allow="admin">
                           <RoleManagement />
                        </RoleRoute>
                     }
                  />
               </Route>

               <Route
                  path="/settings"
                  element={<Redirect to="/dashboard/settings" />}
               />
               <Route
                  path="/review"
                  element={<Redirect to="/dashboard/review" />}
               />
               <Route
                  path="/category-settings"
                  element={<Redirect to="/dashboard/categories" />}
               />
               <Route
                  path="/role-management"
                  element={<Redirect to="/dashboard/roles" />}
               />
               <Route path="/users/:username" element={<UserPage />} />

               <Route path="*" element={<PageNotFound />} />
            </Route>
         </Routes>
      </BrowserRouter>
   );
}
