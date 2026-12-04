/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ToastContainer } from './components/ToastContainer';
import { CampusProvider, useCampus } from './context/CampusContext';
import { AdminDashboardView } from './views/AdminDashboardView';
import { AnalyticsDashboardView } from './views/AnalyticsDashboardView';
import { AuthView } from './views/AuthView';
import { LandingView } from './views/LandingView';
import { LiveActivityView } from './views/LiveActivityView';
import { MainDashboardView } from './views/MainDashboardView';
import { ProfileView } from './views/ProfileView';
import { ReportAvailabilityView } from './views/ReportAvailabilityView';
import { ResourceExplorerView } from './views/ResourceExplorerView';
import { SmartRecommendationsView } from './views/SmartRecommendationsView';

function CampusRouter() {
  const { route } = useCampus();

  switch (route) {
    case 'landing':
      return <LandingView />;
    case 'auth':
      return <AuthView />;
    case 'dashboard':
      return <MainDashboardView />;
    case 'explorer':
      return <ResourceExplorerView />;
    case 'report':
      return <ReportAvailabilityView />;
    case 'recommendations':
      return <SmartRecommendationsView />;
    case 'analytics':
      return <AnalyticsDashboardView />;
    case 'activity':
      return <LiveActivityView />;
    case 'profile':
      return <ProfileView />;
    case 'admin':
      return <AdminDashboardView />;
    default:
      return <LandingView />;
  }
}

export default function App() {
  return (
    <CampusProvider>
      <CampusRouter />
      <ToastContainer />
    </CampusProvider>
  );
}
