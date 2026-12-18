import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { AdminPage } from './pages/AdminPage';
import { CoupleDashboardPage } from './pages/CoupleDashboardPage';
import { DemoPage } from './pages/DemoPage';
import { InvitationPage } from './pages/InvitationPage';
import { LandingPage } from './pages/LandingPage';
import { StudioPage } from './pages/StudioPage';

export const App: React.FC = () => {
  return (
    <LanguageProvider initialLang="ar">
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/demo" element={<DemoPage />} />
          <Route path="/demo/dashboard" element={<CoupleDashboardPage isDemo />} />
          <Route path="/dashboard" element={<CoupleDashboardPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/:slug/dashboard" element={<CoupleDashboardPage />} />
          <Route path="/:slug" element={<InvitationPage />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;
