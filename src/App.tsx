import React, { useState } from 'react';
import { SimulationProvider, useSimulation } from './context/SimulationContext';
import { LoadingScreen } from './components/LoadingScreen';
import { LandingPage } from './pages/LandingPage';
import { AuthSystem } from './pages/AuthSystem';
import { RiderPortal } from './pages/RiderPortal';
import { DriverPortal } from './pages/DriverPortal';
import { PartnerOrgPortal } from './pages/PartnerOrgPortal';
import { AdminPortal } from './pages/AdminPortal';
import { DispatchCenter } from './pages/DispatchCenter';
import { TrainingPortal } from './pages/TrainingPortal';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  Map, 
  Users, 
  Shield, 
  GraduationCap, 
  LogOut, 
  User, 
  ShieldCheck, 
  Building2,
  Calendar,
  History,
  DollarSign,
  FileText,
  Menu,
  X
} from 'lucide-react';

const SidebarNavigation: React.FC = () => {
  const { activeRole, setActiveRole, setActivePage, portalTab, setPortalTab } = useSimulation();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleLogout = () => {
    setActiveRole(null);
    setActivePage('landing');
    setPortalTab('dashboard');
  };

  const navConfigs = {
    Rider: [
      { tab: 'dashboard', label: 'Rider Home', icon: User },
      { tab: 'book-trip', label: 'Book Transit', icon: Calendar },
      { tab: 'history', label: 'Ride History', icon: History }
    ],
    Driver: [
      { tab: 'dashboard', label: 'Active Route', icon: ShieldCheck },
      { tab: 'schedule', label: 'Shift Schedule', icon: Calendar },
      { tab: 'training', label: 'Safety Academy', icon: GraduationCap }
    ],
    Dispatcher: [
      { tab: 'dashboard', label: 'Command Center', icon: Map }
    ],
    'Partner Organization': [
      { tab: 'dashboard', label: 'Partner Home', icon: Building2 },
      { tab: 'bulk-booking', label: 'Schedule Outing', icon: Calendar },
      { tab: 'members', label: 'Roster Directory', icon: Users },
      { tab: 'billing', label: 'Vouchers & Invoices', icon: DollarSign }
    ],
    Administrator: [
      { tab: 'dashboard', label: 'Executive Metrics', icon: Shield },
      { tab: 'logs', label: 'Platform Audit Logs', icon: FileText }
    ],
    'Training Staff': [
      { tab: 'dashboard', label: 'Courses Manager', icon: GraduationCap }
    ]
  };

  const currentNav = activeRole ? navConfigs[activeRole] : [];

  return (
    <>
      {/* Mobile Toggle Button */}
      <button className="mobile-sidebar-toggle" onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}>
        {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div className={`portal-sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`}>
        <div className="portal-logo">
          <div className="logo-indicator"></div>
          <span>COMMUNILINK</span>
        </div>

        <div className="sidebar-role-card">
          <span className="text-xxs font-semibold text-muted" style={{ fontSize: '0.65rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>Current Perspective</span>
          <h4>{activeRole}</h4>
        </div>

        <nav className="sidebar-nav">
          {currentNav.map(item => {
            const IconComponent = item.icon;
            return (
              <div 
                key={item.tab} 
                className={`sidebar-link ${portalTab === item.tab ? 'active' : ''}`}
                onClick={() => {
                  setPortalTab(item.tab);
                  setMobileSidebarOpen(false);
                }}
              >
                <IconComponent size={18} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        {/* PERSPECTIVE QUICK SWAPPER (Client pitch shortcut!) */}
        <div className="perspective-quick-swapper">
          <span className="swapper-title">Pitch Demo Perspective Swapper</span>
          <select 
            className="form-select swapper-select" 
            value={activeRole || ''}
            onChange={(e) => {
              setActiveRole(e.target.value as any);
              setPortalTab('dashboard');
              setMobileSidebarOpen(false);
            }}
          >
            <option value="Rider">Rider App</option>
            <option value="Driver">Driver Hub</option>
            <option value="Dispatcher">Dispatch Center</option>
            <option value="Partner Organization">Hospital / Partner Portal</option>
            <option value="Administrator">Platform Administrator</option>
            <option value="Training Staff">Safety Academy Staff</option>
          </select>
        </div>

        <button className="sidebar-logout-btn" onClick={handleLogout}>
          <LogOut size={16} />
          <span>Exit Gateways</span>
        </button>
      </div>
      
      {/* Mobile backdrop */}
      {mobileSidebarOpen && <div className="sidebar-backdrop" onClick={() => setMobileSidebarOpen(false)}></div>}
    </>
  );
};

const MainPortalView: React.FC = () => {
  const { activeRole, portalTab } = useSimulation();

  return (
    <div className="portal-layout">
      <SidebarNavigation />
      <main className="portal-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeRole || 'empty'}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="page-container"
          >
            {activeRole === 'Rider' && <RiderPortal />}
            {activeRole === 'Driver' && (portalTab === 'training' ? <TrainingPortal /> : <DriverPortal />)}
            {activeRole === 'Dispatcher' && <DispatchCenter />}
            {activeRole === 'Partner Organization' && <PartnerOrgPortal />}
            {activeRole === 'Administrator' && <AdminPortal />}
            {activeRole === 'Training Staff' && <TrainingPortal />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

const AppContent: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const { activePage } = useSimulation();

  return (
    <div className="app-root-wrapper">
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <LoadingScreen onComplete={() => setLoading(false)} />
          </motion.div>
        )}

        {!loading && (
          <motion.div
            key={activePage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="view-wrapper"
          >
            {activePage === 'landing' && <LandingPage />}
            {activePage === 'auth' && <AuthSystem />}
            {activePage === 'portal' && <MainPortalView />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function App() {
  return (
    <SimulationProvider>
      <AppContent />
    </SimulationProvider>
  );
}

export default App;
