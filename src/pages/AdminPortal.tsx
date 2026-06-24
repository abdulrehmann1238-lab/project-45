import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { 
  Shield, 
  Check, 
  UserX
} from 'lucide-react';

export const AdminPortal: React.FC = () => {
  const { metrics, drivers, onboardDriver, logs, portalTab, setPortalTab } = useSimulation();

  // Mock pending drivers applications
  const [pendingDrivers, setPendingDrivers] = useState([
    { id: 'p-1', name: 'Rebecca Sterling', phone: '+1 (555) 701-4491', vehicle: 'EV Sedan', plate: 'TX-R782', accessibility: ['Passenger assistance'] },
    { id: 'p-2', name: 'James Thornton', phone: '+1 (555) 902-1209', vehicle: 'EV Van', plate: 'TX-J091', accessibility: ['Wheelchair ramp', 'Passenger assistance'] }
  ]);

  const handleApproveDriver = (driver: typeof pendingDrivers[0]) => {
    onboardDriver({
      name: driver.name,
      phone: driver.phone,
      vehicleName: `${driver.vehicle} (${driver.plate})`,
      vehicleType: driver.vehicle as any,
      vehiclePlate: driver.plate,
      accessibilitySuited: driver.accessibility
    });

    setPendingDrivers(prev => prev.filter(d => d.id !== driver.id));
  };

  // Recharts Analytics mock data
  const monthlyTripsData = [
    { name: 'Jan', trips: 1400, waitTime: 14.8 },
    { name: 'Feb', trips: 1850, waitTime: 13.9 },
    { name: 'Mar', trips: 2200, waitTime: 13.1 },
    { name: 'Apr', trips: 2900, waitTime: 12.8 },
    { name: 'May', trips: 3600, waitTime: 12.5 },
    { name: 'Jun', trips: 4300, waitTime: 12.4 }
  ];

  const carbonSavingsData = [
    { vehicle: 'Accessible Van', lbs: 12400, fill: '#0EA5E9' },
    { vehicle: 'Eco EV Van', lbs: 18500, fill: '#14B8A6' },
    { vehicle: 'EV Sedan', lbs: 14200, fill: '#8B5CF6' },
    { vehicle: 'EV Mini Bus', lbs: 3820, fill: '#F59E0B' }
  ];

  return (
    <div className="admin-portal-container">
      {/* Header */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Executive Operations Control</h1>
          <p className="portal-subtitle">Platform Management, Fleet Analytics, and Audit Logs.</p>
        </div>
        <div className="user-profile-widget">
          <div className="admin-badge">
            <Shield size={16} />
            <span>Root Admin</span>
          </div>
          <img className="user-avatar" src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120&h=120" alt="Admin avatar" />
        </div>
      </div>

      {portalTab === 'dashboard' && (
        <div className="portal-grid">
          {/* Main Analytics */}
          <div className="grid-main-col">
            
            {/* KPI statistics row */}
            <div className="admin-kpis-grid">
              <div className="card kpi-card">
                <span>Active Database Roster</span>
                <h2>{metrics.ridersCount.toLocaleString()} Riders</h2>
                <div className="kpi-indicator positive">+8.2% monthly</div>
              </div>
              <div className="card kpi-card">
                <span>Total Onboarded Fleet</span>
                <h2>{drivers.length} Drivers</h2>
                <div className="kpi-indicator positive">12 active shifts</div>
              </div>
              <div className="card kpi-card">
                <span>System Latency Score</span>
                <h2>99.8% Health</h2>
                <div className="kpi-indicator neutral">24ms GPS Ping</div>
              </div>
            </div>

            {/* Recharts Analytics graphs */}
            <div className="card mt-6" style={{ marginTop: '24px' }}>
              <h3>Transit Demand & Dispatch Waiting Trends</h3>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Showing completed rides volume paired with wait duration metrics.</p>
              
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <LineChart data={monthlyTripsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={12} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#FFF', borderColor: '#E7ECF2', borderRadius: '12px' }} />
                    <Line type="monotone" dataKey="trips" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} name="Trips Completed" />
                    <Line type="monotone" dataKey="waitTime" stroke="var(--color-warning)" strokeWidth={2} dot={{ r: 3 }} name="Avg Wait (Mins)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid-2 mt-6" style={{ marginTop: '24px' }}>
              <div className="card">
                <h3>CO2 Savings (Lbs Offset by Vehicle Class)</h3>
                <div className="mt-4" style={{ marginTop: '16px', width: '100%', height: 200 }}>
                  <ResponsiveContainer>
                    <BarChart data={carbonSavingsData} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="vehicle" stroke="#64748B" fontSize={10} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ background: '#FFF', borderColor: '#E7ECF2', borderRadius: '8px' }} />
                      <Bar dataKey="lbs" radius={[6, 6, 0, 0]}>
                        {carbonSavingsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pending Approvals */}
              <div className="card">
                <div className="card-header flex-between">
                  <h3>Pending Driver Licenses</h3>
                  <span className="badge badge-warning">{pendingDrivers.length} Pending</span>
                </div>
                
                <div className="approvals-list">
                  {pendingDrivers.length === 0 ? (
                    <div className="empty-state-card flex-center" style={{ height: '140px' }}>
                      <p className="text-muted text-sm">All driver applications vetted.</p>
                    </div>
                  ) : (
                    pendingDrivers.map(d => (
                      <div key={d.id} className="approval-item-card flex-between">
                        <div className="approval-info">
                          <strong>{d.name}</strong>
                          <p className="text-xs text-muted">{d.vehicle} ({d.plate})</p>
                        </div>
                        <div className="approval-actions" style={{ display: 'flex', gap: '8px' }}>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }} onClick={() => handleApproveDriver(d)}>
                            <Check size={14} color="var(--color-success)" />
                          </button>
                          <button className="btn btn-secondary btn-sm" style={{ padding: '6px' }} onClick={() => setPendingDrivers(prev => prev.filter(item => item.id !== d.id))}>
                            <UserX size={14} color="var(--color-danger)" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Sidebar Audit Feed */}
          <div className="grid-side-col">
            <div className="card">
              <div className="card-header flex-between">
                <h3>Live Operations Audit</h3>
                <span className="live-ping"></span>
              </div>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Chronological system events synced dynamically.</p>
              
              <div className="audit-logs-feed">
                {logs.slice(0, 8).map(log => (
                  <div key={log.id} className="audit-log-item">
                    <div className="log-meta">
                      <span className="log-time">{log.timestamp}</span>
                      <span className={`log-badge badge-${log.type === 'error' ? 'danger' : log.type === 'success' ? 'success' : 'info'}`}>{log.role}</span>
                    </div>
                    <p className="log-message">{log.message}</p>
                  </div>
                ))}
              </div>
              <button className="btn btn-secondary btn-sm mt-4 w-full" style={{ marginTop: '16px', width: '100%' }} onClick={() => setPortalTab('logs')}>View Detailed Logs</button>
            </div>
          </div>
        </div>
      )}

      {portalTab === 'logs' && (
        <div className="card">
          <div className="card-header flex-between">
            <div>
              <h3>Detailed Platform Audit Logs</h3>
              <p className="text-muted">Total loaded logs: {logs.length}</p>
            </div>
            <button className="btn btn-secondary btn-sm">Export CSV</button>
          </div>

          <div className="audit-logs-full-table">
            <div className="table-header-row" style={{ gridTemplateColumns: '100px 100px 100px 1fr' }}>
              <span>Time</span>
              <span>Context</span>
              <span>Severity</span>
              <span>Message</span>
            </div>
            {logs.map(log => (
              <div key={log.id} className="table-data-row" style={{ gridTemplateColumns: '100px 100px 100px 1fr' }}>
                <span>{log.timestamp}</span>
                <span className="font-semibold">{log.role.toUpperCase()}</span>
                <span className={`badge ${log.type === 'error' ? 'badge-danger' : log.type === 'success' ? 'badge-success' : 'badge-info'}`}>{log.type}</span>
                <span>{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .admin-portal-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .admin-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background-color: rgba(100, 116, 139, 0.08);
          color: var(--text-muted);
          font-weight: 600;
          font-size: 0.82rem;
          border-radius: var(--radius-full);
          border: 1px solid rgba(100, 116, 139, 0.15);
        }

        .admin-kpis-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        @media (max-width: 768px) {
          .admin-kpis-grid {
            grid-template-columns: 1fr;
          }
        }

        .kpi-card {
          text-align: left;
        }

        .kpi-card span {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 700;
          text-transform: uppercase;
        }

        .kpi-card h2 {
          font-size: 1.45rem;
          margin: 6px 0;
        }

        .kpi-indicator {
          font-size: 0.72rem;
          font-weight: 600;
        }

        .kpi-indicator.positive { color: var(--color-success); }
        .kpi-indicator.neutral { color: var(--text-muted); }

        /* Approval listing items */
        .approvals-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 16px;
        }

        .approval-item-card {
          padding: 12px 16px;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          background-color: var(--bg-contrast);
          text-align: left;
        }

        .approval-info strong {
          font-size: 0.88rem;
          color: var(--text-primary);
        }

        /* Audit Feed */
        .audit-logs-feed {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 480px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .audit-log-item {
          padding: 10px;
          border-bottom: 1px solid var(--border-color);
          text-align: left;
        }

        .log-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .log-time {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        .log-badge {
          font-size: 0.65rem;
          font-weight: 700;
        }

        .log-message {
          font-size: 0.78rem;
          color: var(--text-secondary);
          line-height: 1.4;
        }
      `}</style>
    </div>
  );
};
