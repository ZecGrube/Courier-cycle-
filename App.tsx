
import React, { useState } from 'react';
import { WinterProvider } from './contexts/WinterContext';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ProfileProvider } from './contexts/ProfileContext';
import { IcePulseLayout } from './components/IcePulseLayout';
import { Dashboard } from './pages/Dashboard';
import { Tribe } from './pages/Tribe';
import { Calibration } from './pages/Calibration';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'tribe': return <Tribe />;
      case 'calibration': return <Calibration />;
      default: return <Dashboard />;
    }
  };

  return (
    <IcePulseLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </IcePulseLayout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <ProfileProvider>
          <WinterProvider>
            <AppContent />
          </WinterProvider>
        </ProfileProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}
