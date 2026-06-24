import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import type { Hub } from '../context/SimulationContext';
import { 
  Building2, 
  Calendar, 
  Plus, 
  CheckCircle
} from 'lucide-react';

export const PartnerOrgPortal: React.FC = () => {
  const { hubs, bulkBookTrips, portalTab, setPortalTab } = useSimulation();

  // Outing form states
  const [pickup, setPickup] = useState<Hub | null>(null);
  const [destination, setDestination] = useState<Hub | null>(null);
  const [date, setDate] = useState('Today');
  const [time, setTime] = useState('02:00 PM');
  const [passengersList, setPassengersList] = useState<string[]>([
    'Diana Ross',
    'Gerald Fletcher',
    'Alice Young'
  ]);
  const [newPassengerName, setNewPassengerName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddPassenger = () => {
    if (!newPassengerName.trim()) return;
    setPassengersList(prev => [...prev, newPassengerName.trim()]);
    setNewPassengerName('');
  };

  const handleRemovePassenger = (idx: number) => {
    setPassengersList(prev => prev.filter((_, i) => i !== idx));
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup || !destination || passengersList.length === 0) return;

    // Compile into trips format
    const compiledTrips = passengersList.map(name => ({
      riderName: name,
      riderPhone: '+1 (555) ' + Math.floor(100 + Math.random() * 900) + '-' + Math.floor(1000 + Math.random() * 9000),
      pickupName: pickup.name,
      destName: destination.name,
      pickupCoords: pickup.coords,
      destCoords: destination.coords,
      time,
      date,
      accessibility: ['Passenger assistance', 'Low-step entry'], // Default safe assistance for elderly
      notes: 'Bulk partner outing scheduled by Golden Oaks senior staff.'
    }));

    bulkBookTrips(compiledTrips);
    setSuccessMsg(`Bulk booking successful! ${passengersList.length} rides registered in dispatch queue.`);
    
    // Reset form after timeout
    setTimeout(() => {
      setSuccessMsg('');
      setPortalTab('dashboard');
    }, 2000);
  };

  // Static list of community members
  const [communityMembers] = useState([
    { id: 'm1', name: 'Clara Henderson', age: 78, aid: 'Wheelchair user', status: 'Active' },
    { id: 'm2', name: 'Samuel Jackson', age: 82, aid: 'Cane assistance', status: 'Active' },
    { id: 'm3', name: 'Diana Ross', age: 71, aid: 'Guide dog companion', status: 'Active' },
    { id: 'm4', name: 'Gerald Fletcher', age: 85, aid: 'Power chair user', status: 'Active' },
    { id: 'm5', name: 'Alice Young', age: 67, aid: 'Low-step entrance', status: 'Active' },
  ]);

  return (
    <div className="partner-portal-container">
      {/* Header */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Partner Organization Suite</h1>
          <p className="portal-subtitle">Golden Oaks Senior Living Center — Coordinator View</p>
        </div>
        <div className="user-profile-widget">
          <div className="org-badge">
            <Building2 size={16} />
            <span>Premium Partner</span>
          </div>
          <div className="org-logo-placeholder">GO</div>
        </div>
      </div>

      {portalTab === 'dashboard' && (
        <div className="portal-grid">
          {/* Main Content */}
          <div className="grid-main-col">
            <div className="card hero-action-card flex-between">
              <div>
                <h2>Schedule Community Outing</h2>
                <p>Plan medical shuttles, library excursions, or grocery loops for multiple residents simultaneously.</p>
                <button className="btn btn-primary mt-4" style={{ marginTop: '16px' }} onClick={() => setPortalTab('bulk-booking')}>
                  <span>Launch Outing Scheduler</span>
                  <Calendar size={16} />
                </button>
              </div>
            </div>

            {/* Quick analytics card */}
            <div className="card mt-6" style={{ marginTop: '24px' }}>
              <h3>Golden Oaks Usage Summary</h3>
              <div className="grid-3 mt-4" style={{ marginTop: '16px' }}>
                <div className="p-stat-box">
                  <span>Trips Scheduled</span>
                  <strong>142 Rides</strong>
                </div>
                <div className="p-stat-box">
                  <span>Carbon Saved</span>
                  <strong>840 Lbs CO2</strong>
                </div>
                <div className="p-stat-box">
                  <span>Voucher Balance</span>
                  <strong>$1,240.00</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="grid-side-col">
            <div className="card">
              <h3>Community Members</h3>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Golden Oaks registered roster.</p>
              <div className="member-list-mini">
                {communityMembers.map(m => (
                  <div key={m.id} className="member-mini-item">
                    <strong>{m.name}</strong>
                    <span className="text-xs text-muted">{m.aid}</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-secondary btn-sm mt-4 w-full" style={{ marginTop: '16px', width: '100%' }} onClick={() => setPortalTab('members')}>Manage Directory</button>
            </div>
          </div>
        </div>
      )}

      {portalTab === 'bulk-booking' && (
        <div className="card">
          <div className="card-header">
            <h3>Schedule Group Outing (Bulk Booking)</h3>
            <p className="text-muted">Generate multiple single-passenger transit routes simultaneously, automatically optimized by dispatch.</p>
          </div>

          {successMsg ? (
            <div className="alert-box-success text-center" style={{ padding: '40px' }}>
              <CheckCircle size={48} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
              <h3>Bookings Submitted</h3>
              <p>{successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleBulkSubmit} className="bulk-booking-form">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">DEPARTING HUB</label>
                  <select 
                    className="form-select"
                    value={pickup?.id || ''}
                    onChange={(e) => setPickup(hubs.find(h => h.id === e.target.value) || null)}
                  >
                    <option value="">-- Choose Origin Hub --</option>
                    {hubs.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">DESTINATION HUB</label>
                  <select 
                    className="form-select"
                    value={destination?.id || ''}
                    onChange={(e) => setDestination(hubs.find(h => h.id === e.target.value) || null)}
                  >
                    <option value="">-- Choose Dropoff Hub --</option>
                    {hubs.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid-2 mt-4" style={{ marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label">OUTING DATE</label>
                  <select className="form-select" value={date} onChange={(e) => setDate(e.target.value)}>
                    <option value="Today">Today</option>
                    <option value="Tomorrow">Tomorrow</option>
                    <option value="Next Wednesday">Next Wednesday</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">DEPARTURE TIME</label>
                  <input type="text" className="form-input" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>

              {/* Passenger list roster manager */}
              <div className="form-group mt-6" style={{ marginTop: '24px' }}>
                <label className="form-label">OUTING RIDER ROSTER ({passengersList.length})</label>
                <div className="roster-builder-input-row" style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <input 
                    type="text" 
                    placeholder="Enter resident name..." 
                    className="form-input" 
                    value={newPassengerName}
                    onChange={(e) => setNewPassengerName(e.target.value)}
                  />
                  <button type="button" className="btn btn-secondary" onClick={handleAddPassenger}>Add Resident</button>
                </div>
                <div className="roster-list-chips">
                  {passengersList.map((name, idx) => (
                    <div key={idx} className="roster-chip flex-between">
                      <span>{name}</span>
                      <button type="button" className="btn-link text-danger" onClick={() => handleRemovePassenger(idx)}>✕</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-actions flex-between mt-8" style={{ marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setPortalTab('dashboard')}>Cancel</button>
                <button type="submit" className="btn btn-accent" disabled={!pickup || !destination || passengersList.length === 0}>
                  <span>Schedule Roster Trip</span>
                  <Plus size={16} />
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {portalTab === 'members' && (
        <div className="card">
          <div className="card-header flex-between">
            <div>
              <h3>Golden Oaks Residents Directory</h3>
              <p className="text-muted">Total registered: {communityMembers.length}</p>
            </div>
            <button className="btn btn-accent btn-sm">Add New Resident</button>
          </div>

          <div className="members-directory-list">
            <div className="table-header-row" style={{ gridTemplateColumns: '1fr 80px 180px 100px' }}>
              <span>Resident Name</span>
              <span>Age</span>
              <span>Assistance Need</span>
              <span>Status</span>
            </div>
            {communityMembers.map(m => (
              <div key={m.id} className="table-data-row" style={{ gridTemplateColumns: '1fr 80px 180px 100px' }}>
                <strong>{m.name}</strong>
                <span>{m.age}</span>
                <span>{m.aid}</span>
                <span className="badge badge-success">{m.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {portalTab === 'billing' && (
        <div className="card">
          <h3>Grant Vouchers & Billing</h3>
          <p className="text-muted">Review grants and claim invoices for council-supported transportation.</p>

          <div className="billing-table mt-4" style={{ marginTop: '16px' }}>
            <div className="table-header-row" style={{ gridTemplateColumns: '120px 1fr 140px 120px' }}>
              <span>Invoice Date</span>
              <span>Reference Outing</span>
              <span>Passenger Count</span>
              <span>Status</span>
            </div>
            <div className="table-data-row" style={{ gridTemplateColumns: '120px 1fr 140px 120px' }}>
              <span>06/20/2026</span>
              <strong>Grocery excursion loop</strong>
              <span>5 riders</span>
              <span className="badge badge-success">Paid via Grant</span>
            </div>
            <div className="table-data-row" style={{ gridTemplateColumns: '120px 1fr 140px 120px' }}>
              <span>06/18/2026</span>
              <strong>Weekly Medical Clinic trip</strong>
              <span>3 riders</span>
              <span className="badge badge-success">Paid via Grant</span>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .partner-portal-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .org-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background-color: rgba(139, 92, 246, 0.08);
          color: #8B5CF6;
          font-weight: 600;
          font-size: 0.82rem;
          border-radius: var(--radius-full);
          border: 1px solid rgba(139, 92, 246, 0.15);
        }

        .org-logo-placeholder {
          width: 44px;
          height: 44px;
          background-color: #8B5CF6;
          color: white;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
        }

        .p-stat-box {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          padding: 16px;
          border-radius: var(--radius-md);
          text-align: left;
        }

        .p-stat-box span {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .p-stat-box strong {
          display: block;
          font-size: 1.35rem;
          color: var(--text-primary);
          margin-top: 4px;
        }

        .member-list-mini {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 12px;
        }

        .member-mini-item {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          border: 1px solid var(--border-color);
          border-radius: 6px;
          background-color: var(--bg-contrast);
          font-size: 0.85rem;
        }

        /* Outing Roster chips */
        .roster-list-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px;
          min-height: 80px;
        }

        .roster-chip {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 6px 12px;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          font-size: 0.82rem;
          font-weight: 500;
        }

        .alert-box-success {
          background-color: rgba(34, 197, 94, 0.04);
          border: 1px dashed rgba(34, 197, 94, 0.2);
          border-radius: var(--radius-lg);
          padding: 40px;
        }
      `}</style>
    </div>
  );
};
