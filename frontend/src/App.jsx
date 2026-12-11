import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CompaniesPage } from './pages/CompaniesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { FinancialUploadPage } from './pages/FinancialUploadPage';
import { HistoricalFinancialsPage } from './pages/HistoricalFinancialsPage';
import { ThreeStatementPage } from './pages/ThreeStatementPage';
import { DCFValuationPage } from './pages/DCFValuationPage';
import { LBOModelPage } from './pages/LBOModelPage';
import { ExcelExportPage } from './pages/ExcelExportPage';
import { AuditHistoryPage } from './pages/AuditHistoryPage';
import { FinancialModelsPage } from './pages/FinancialModelsPage';
import { TemplatesPage } from './pages/TemplatesPage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1
    }
  }
});

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* 1. Public Landing / Home Page */}
            <Route path="/" element={<LandingPage />} />

            {/* 2. Public Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* 3. Protected Financial Modeling SaaS Workspace */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/new" element={<CreateProjectPage />} />
              <Route path="/projects/:id" element={<ProjectDetailPage />} />
              <Route path="/projects/:id/upload" element={<FinancialUploadPage />} />
              <Route path="/projects/:id/financials" element={<HistoricalFinancialsPage />} />
              <Route path="/projects/:id/three-statement" element={<ThreeStatementPage />} />
              <Route path="/projects/:id/dcf" element={<DCFValuationPage />} />
              <Route path="/projects/:id/lbo" element={<LBOModelPage />} />
              <Route path="/projects/:id/export" element={<ExcelExportPage />} />
              <Route path="/projects/:id/audit" element={<AuditHistoryPage />} />
              <Route path="/models" element={<FinancialModelsPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/audit" element={<AuditHistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
