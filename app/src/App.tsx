import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SpeedInsights } from '@vercel/speed-insights/react';
import './index.css';
import WhatsAppButton from './components/WhatsAppButton';
import EventPopup from './components/EventPopup';

// Lazy loaded pages
const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const InstitutePage = React.lazy(() => import('./pages/InstitutePage'));
const AgendaPage = React.lazy(() => import('./pages/AgendaPage'));
const CalendarPage = React.lazy(() => import('./pages/CalendarPage'));
const CoursesLandingPage = React.lazy(() => import('./pages/CoursesLandingPage'));
const CoworkingPage = React.lazy(() => import('./pages/CoworkingPage'));
const WorkstationsLandingPage = React.lazy(() => import('./pages/coworking/WorkstationsLandingPage'));
const MeetingRoomsLandingPage = React.lazy(() => import('./pages/coworking/MeetingRoomsLandingPage'));
const AuditoriumLandingPage = React.lazy(() => import('./pages/coworking/AuditoriumLandingPage'));
const FiscalAddressLandingPage = React.lazy(() => import('./pages/coworking/FiscalAddressLandingPage'));
const PlanoAbertoPage = React.lazy(() => import('./pages/PlanoAbertoPage'));
const FitiPage = React.lazy(() => import('./pages/FitiPage'));
const DonationPage = React.lazy(() => import('./pages/DonationPage'));
const DonationSuccessPage = React.lazy(() => import('./pages/DonationSuccessPage'));
const DonationCancelPage = React.lazy(() => import('./pages/DonationCancelPage'));
const SurveyPage = React.lazy(() => import('./pages/SurveyPage'));
const PrivacyPolicyPage = React.lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfUsePage = React.lazy(() => import('./pages/TermsOfUsePage'));
const AdminAuthLayout = React.lazy(() => import('./layouts/AdminAuthLayout'));
const ProtectedRoute = React.lazy(() => import('./components/ProtectedRoute'));
const AdminLayout = React.lazy(() => import('./layouts/AdminLayout'));
const LeadsListPage = React.lazy(() => import('./pages/admin/LeadsListPage'));
const LeadDetailPage = React.lazy(() => import('./pages/admin/LeadDetailPage'));
const PipelinesPage = React.lazy(() => import('./pages/admin/PipelinesPage'));
const TasksPage = React.lazy(() => import('./pages/admin/TasksPage'));
const ReportsPage = React.lazy(() => import('./pages/admin/ReportsPage'));
const SettingsPage = React.lazy(() => import('./pages/admin/SettingsPage'));
const BookingsAdminPage = React.lazy(() => import('./pages/admin/BookingsAdminPage'));
const SurveyAdminPage = React.lazy(() => import('./pages/admin/SurveyAdminPage'));
const LoginPage = React.lazy(() => import('./pages/admin/LoginPage'));
const FinanceiroPage = React.lazy(() => import('./pages/FinanceiroPage'));


// Loading Fallback
const PageLoader = () => (
  <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
  </div>
);

function App() {
  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Website */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/instituto" element={<InstitutePage />} />
          <Route path="/plano-sequencia" element={<PlanoAbertoPage />} />
          <Route path="/plano-aberto" element={<PlanoAbertoPage />} />
          <Route path="/cursos" element={<CoursesLandingPage />} />
          <Route path="/coworking" element={<CoworkingPage />} />
          <Route path="/coworking/estacoes-de-trabalho" element={<WorkstationsLandingPage />} />
          <Route path="/coworking/salas-de-reuniao" element={<MeetingRoomsLandingPage />} />
          <Route path="/coworking/auditorio" element={<AuditoriumLandingPage />} />
          <Route path="/coworking/endereco-fiscal" element={<FiscalAddressLandingPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/calendario" element={<CalendarPage />} />
          <Route path="/fiti" element={<FitiPage />} />
          <Route path="/doar" element={<DonationPage />} />
          <Route path="/doacao-sucesso" element={<DonationSuccessPage />} />
          <Route path="/doacao-cancelada" element={<DonationCancelPage />} />
          <Route path="/pesquisa" element={<SurveyPage />} />
          <Route path="/politica-de-privacidade" element={<PrivacyPolicyPage />} />
          <Route path="/termos-de-uso" element={<TermsOfUsePage />} />
          {/* Área interna: dashboard financeiro, restrito a contas @vilatechub.com.br */}
          <Route path="/financeiro" element={<FinanceiroPage />} />

          <Route element={<AdminAuthLayout />}>
            <Route path="/admin/login" element={<LoginPage />} />

            <Route path="/admin" element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<LeadsListPage />} />
              <Route path="leads" element={<LeadsListPage />} />
              <Route path="leads/:id" element={<LeadDetailPage />} />
              <Route path="pipelines" element={<PipelinesPage />} />
              <Route path="bookings" element={<BookingsAdminPage />} />
              <Route path="pesquisa" element={<SurveyAdminPage />} />
              <Route path="tasks" element={<TasksPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>

      <WhatsAppButton />
      <EventPopup />
      <SpeedInsights />
    </Router>
  );
}

export default App;
