import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AdminLayout from './layouts/AdminLayout';
import AuthLayout from './layouts/AuthLayout';
import LoginPage from './features/auth/pages/LoginPage';
import RegisterPage from './features/auth/pages/RegisterPage';
import DashboardPage from './features/dashboard/pages/DashboardPage';
import ContactListPage from './features/contacts/pages/ContactListPage';
import ContactFormPage from './features/contacts/pages/ContactFormPage';
import ContactImportPage from './features/contacts/pages/ContactImportPage';
import CampaignListPage from './features/campaigns/pages/CampaignListPage';
import CampaignCreatePage from './features/campaigns/pages/CampaignCreatePage';
import CampaignDetailPage from './features/campaigns/pages/CampaignDetailPage';
import MessageHistoryPage from './features/message/pages/MessageHistoryPage';
import ReportsPage from './features/reports/pages/ReportsPage';
import AnalyticsPage from './features/reports/pages/AnalyticsPage';
import SettingsPage from './features/settings/pages/SettingsPage';
import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            
            {/* Contact Routes */}
            <Route path="/contacts" element={<ContactListPage />} />
            <Route path="/contacts/create" element={<ContactFormPage />} />
            <Route path="/contacts/:id/edit" element={<ContactFormPage />} />
            <Route path="/contacts/import" element={<ContactImportPage />} />

            {/* Campaigns Routes */}
            <Route path="/campaigns" element={<CampaignListPage />} />
            <Route path="/campaigns/create" element={<CampaignCreatePage />} />
            <Route path="/campaigns/:id" element={<CampaignDetailPage />} />

            {/* History message page */}
            <Route path="/messages" element={<MessageHistoryPage />} />

            {/* Reports page */}
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />

            {/* Settings page */}
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;