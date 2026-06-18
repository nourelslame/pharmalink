import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// Layouts
import { AppLayout } from './components/layout/AppLayout';
import { PublicLayout } from './components/layout/PublicLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Other Pages
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { PharmaciesPage } from './pages/pharmacies/PharmaciesPage';
import { MedicinesPage } from './pages/medicines/MedicinesPage';

const ProfilePage = () => <div className="p-4">Profile (En construction)</div>;
const UsersPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Utilisateurs</h2><p>Page en cours de construction</p></div>;
const SuppliersPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Fournisseurs</h2><p>Page en cours de construction</p></div>;
const CategoriesPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Catégories</h2><p>Page en cours de construction</p></div>;
const NotificationsPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Notifications</h2><p>Page en cours de construction</p></div>;
const SettingsPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Paramètres</h2><p>Page en cours de construction</p></div>;
const InventoryPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Inventaire</h2><p>Page en cours de construction</p></div>;
const OrdersPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Commandes</h2><p>Page en cours de construction</p></div>;
const ReservationsPage = () => <div className="p-4 flex flex-col items-center justify-center h-full text-slate-500"><div className="text-4xl mb-4">🚧</div><h2 className="text-2xl font-bold">Réservations</h2><p>Page en cours de construction</p></div>;
const NotFoundPage = () => <div className="p-4 text-center">404 - Not Found</div>;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  const { i18n } = useTranslation();

  // Initialize theme and language on load
  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
    if (i18n.language === 'ar') {
      document.body.classList.add('rtl-font');
    } else {
      document.body.classList.remove('rtl-font');
    }
  }, [i18n.language]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster position="top-center" richColors />
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
          <Route path="/auth/login" element={<LoginPage />} />
            <Route path="/auth/register" element={<RegisterPage />} />
            <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/pharmacies" element={<PharmaciesPage />} />
            <Route path="/medicines" element={<MedicinesPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/suppliers" element={<SuppliersPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/reservations" element={<ReservationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            {/* Add more routes here as we implement them */}
          </Route>

          {/* Catch all */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
