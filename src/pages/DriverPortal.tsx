import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { 
  Navigation, 
  Clock, 
  Phone, 
  Check, 
  DollarSign, 
  Award, 
  BookOpen, 
  FileText,
  AlertTriangle
} from 'lucide-react';

export const DriverPortal: React.FC = () => {
  const { 
    drivers, 
    trips, 
    updateDriverStatus, 
    completeTripFromDriver, 
    portalTab, 
    setPortalTab,
    currentDriverId
  } = useSimulation();

  const currentDriver = drivers.find(d => d.id === currentDriverId) || drivers[0];

  // Shift logs
  const [shiftAvailable, setShiftAvailable] = useState(true);

  // Active Job state
  const activeTrip = trips.find(t => t.driverId === currentDriver.id && t.status !== 'completed' && t.status !== 'cancelled');

  const handleToggleShift = () => {
    const nextStatus = shiftAvailable ? 'offline' : 'online';
    updateDriverStatus(currentDriver.id, nextStatus);
    setShiftAvailable(!shiftAvailable);
  };

  return (
    <div className="driver-portal-container">
      {/* Portal Header */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Driver Operations</h1>
          <p className="portal-subtitle">Shift vehicle: {currentDriver.vehicleName} ({currentDriver.vehiclePlate})</p>
        </div>
        
        <div className="user-profile-widget">
          {/* Availability Toggle */}
          <div className="shift-toggle-box">
            <span className="text-xs font-semibold text-muted">SHIFT STATUS</span>
            <button 
              className={`btn btn-sm ${shiftAvailable ? 'btn-success' : 'btn-secondary'}`}
              onClick={handleToggleShift}
            >
              {shiftAvailable ? 'ACTIVE & ONLINE' : 'GO OFFLINE'}
            </button>
          </div>
          <img className="user-avatar" src={currentDriver.avatar} alt="Driver avatar" />
        </div>
      </div>

      {portalTab === 'dashboard' && (
        <div className="portal-grid">
          {/* Main Column */}
          <div className="grid-main-col">
            
            {/* Active Assignment Monitor */}
            {activeTrip ? (
              <div className="card active-job-card fade-in">
                <div className="card-header flex-between">
                  <span className="badge badge-warning">Active Assignment</span>
                  <span className="text-xs text-muted">ID: {activeTrip.id.toUpperCase()}</span>
                </div>

                <div className="job-rider-details">
                  <img className="rider-avatar-md" src={activeTrip.riderAvatar} alt="" />
                  <div>
                    <h3>{activeTrip.riderName}</h3>
                    <p className="text-sm text-muted">Accessibility aids: {activeTrip.accessibility.length > 0 ? activeTrip.accessibility.join(', ') : 'None requested'}</p>
                  </div>
                  <div className="job-phone ml-auto" style={{ marginLeft: 'auto' }}>
                    <Phone size={16} />
                    <span>{activeTrip.riderPhone}</span>
                  </div>
                </div>

                <div className="job-route-timeline mt-4" style={{ marginTop: '16px' }}>
                  <div className="j-point">
                    <span className="j-dot pickup"></span>
                    <div>
                      <span>PICKUP</span>
                      <strong>{activeTrip.pickupName}</strong>
                    </div>
                  </div>
                  <div className="j-point">
                    <span className="j-dot dropoff"></span>
                    <div>
                      <span>DESTINATION</span>
                      <strong>{activeTrip.destName}</strong>
                    </div>
                  </div>
                </div>

                {activeTrip.notes && (
                  <div className="job-notes-card mt-3" style={{ marginTop: '12px' }}>
                    <AlertTriangle size={14} color="var(--color-warning)" />
                    <p>Notes: "{activeTrip.notes}"</p>
                  </div>
                )}

                {/* Simulated Telemetry Control HUD */}
                <div className="nav-simulator-hud mt-6" style={{ marginTop: '24px' }}>
                  <div className="hud-header">
                    <Navigation size={16} color="var(--accent-primary)" />
                    <span>Simulated Navigation System</span>
                  </div>
                  <div className="hud-body">
                    <p className="text-xs text-muted">Use the dispatcher center page or wait for ticks to advance coordinates. Alternatively, finalize the ride steps below:</p>
                    
                    <div className="hud-actions-row mt-4" style={{ marginTop: '16px', display: 'flex', gap: '12px' }}>
                      {activeTrip.status === 'assigned' && (
                        <button className="btn btn-primary w-full" onClick={() => updateDriverStatus(currentDriver.id, 'en_route')}>
                          Begin Route to Pickup
                        </button>
                      )}
                      {activeTrip.status === 'en_route' && (
                        <button className="btn btn-warning w-full" onClick={() => updateDriverStatus(currentDriver.id, 'arrived')}>
                          Confirm Driver Arrived
                        </button>
                      )}
                      {activeTrip.status === 'arrived' && (
                        <button className="btn btn-success w-full" onClick={() => updateDriverStatus(currentDriver.id, 'trip_active')}>
                          Confirm Passenger Boarded
                        </button>
                      )}
                      {activeTrip.status === 'active' && (
                        <button className="btn btn-accent w-full" onClick={() => completeTripFromDriver(currentDriver.id)}>
                          Complete Trip & Submit Invoice
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card empty-job-card text-center" style={{ padding: '48px' }}>
                <Clock size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px' }} />
                <h3>Awaiting Trip Assignment</h3>
                <p className="text-muted max-w-sm" style={{ maxWidth: '380px', margin: '8px auto' }}>
                  Your status is online. The command center will automatically match you with nearby community transit requests.
                </p>
                <p className="text-xs text-muted mt-2">Tip: Go to the Rider Portal to schedule a booking, then use Dispatch to assign yourself.</p>
              </div>
            )}

            {/* Shift Summary charts / cards */}
            <div className="grid-2 mt-6" style={{ marginTop: '24px' }}>
              <div className="card">
                <h3>Vehicle Documents</h3>
                <div className="document-list mt-3" style={{ marginTop: '12px' }}>
                  <div className="doc-item flex-between">
                    <div className="doc-title">
                      <FileText size={16} />
                      <span>Commercial Liability Ins</span>
                    </div>
                    <span className="badge badge-success">Verified</span>
                  </div>
                  <div className="doc-item flex-between mt-2" style={{ marginTop: '8px' }}>
                    <div className="doc-title">
                      <FileText size={16} />
                      <span>CPR & First Aid Cert</span>
                    </div>
                    <span className="badge badge-success">Verified</span>
                  </div>
                  <div className="doc-item flex-between mt-2" style={{ marginTop: '8px' }}>
                    <div className="doc-title">
                      <FileText size={16} />
                      <span>EV Charging Fleet Auth</span>
                    </div>
                    <span className="badge badge-success">Verified</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3>Driver Academy courses</h3>
                <p className="text-xs text-muted">Keep credentials up to date via the safety academy.</p>
                <div className="training-cta mt-4" style={{ marginTop: '16px' }}>
                  <div className="cta-icon-row flex-between">
                    <BookOpen size={24} color="var(--accent-primary)" />
                    <span className="badge badge-info">1 Course Pending</span>
                  </div>
                  <h4 className="mt-2" style={{ marginTop: '8px' }}>Passenger Assistance Techniques</h4>
                  <p className="text-xs text-muted">Annual refresher on secure loading operations.</p>
                  <button className="btn btn-secondary btn-sm mt-3" style={{ marginTop: '12px' }} onClick={() => setPortalTab('training')}>Open Course</button>
                </div>
              </div>
            </div>

          </div>

          {/* Sidebar Stats Column */}
          <div className="grid-side-col">
            <div className="card stat-mini-card">
              <div className="card-header-icon bg-success">
                <DollarSign size={20} color="#FFF" />
              </div>
              <div className="mt-2" style={{ marginTop: '8px' }}>
                <span>Today's Earnings</span>
                <h2>${currentDriver.earnings.toFixed(2)}</h2>
                <p className="text-xs text-muted">Paid monthly via community vouchers</p>
              </div>
            </div>

            <div className="card stat-mini-card mt-6" style={{ marginTop: '24px' }}>
              <div className="card-header-icon bg-primary">
                <Check size={20} color="#FFF" />
              </div>
              <div className="mt-2" style={{ marginTop: '8px' }}>
                <span>Trips Completed</span>
                <h2>{currentDriver.tripsCompleted}</h2>
                <p className="text-xs text-muted">All-time volunteer milestones</p>
              </div>
            </div>

            <div className="card stat-mini-card mt-6" style={{ marginTop: '24px' }}>
              <div className="card-header-icon bg-warning">
                <Award size={20} color="#FFF" />
              </div>
              <div className="mt-2" style={{ marginTop: '8px' }}>
                <span>Feedback Rating</span>
                <h2>{currentDriver.rating} ★</h2>
                <p className="text-xs text-muted">Out of 120 passenger surveys</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {portalTab === 'schedule' && (
        <div className="card">
          <h3>Shift Schedule Planner</h3>
          <p className="text-muted mb-4">Set your active weekly schedule so dispatcher algorithms allocate rides correctly.</p>
          <div className="schedule-table">
            <div className="schedule-header">
              <span>Day</span>
              <span>Available Shift Range</span>
              <span>Assigned Vehicle</span>
              <span>Actions</span>
            </div>
            <div className="schedule-row">
              <strong>Monday</strong>
              <span>08:00 AM - 12:00 PM</span>
              <span>Accessible Van #402</span>
              <button className="btn btn-secondary btn-sm">Edit</button>
            </div>
            <div className="schedule-row">
              <strong>Wednesday</strong>
              <span>08:00 AM - 12:00 PM</span>
              <span>Accessible Van #402</span>
              <button className="btn btn-secondary btn-sm">Edit</button>
            </div>
            <div className="schedule-row">
              <strong>Friday</strong>
              <span>01:00 PM - 05:00 PM</span>
              <span>Eco Shuttle #12</span>
              <button className="btn btn-secondary btn-sm">Edit</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .driver-portal-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .shift-toggle-box {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .active-job-card {
          border-left: 4px solid var(--color-warning);
          background: linear-gradient(135deg, rgba(245, 158, 11, 0.02) 0%, rgba(255, 255, 255, 0.5) 100%);
        }

        .job-rider-details {
          display: flex;
          align-items: center;
          gap: 16px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .job-phone {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          color: var(--text-muted);
          background-color: var(--bg-contrast);
          padding: 8px 12px;
          border-radius: 6px;
        }

        .job-route-timeline {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .j-point {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .j-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .j-dot.pickup { background-color: var(--accent-primary); }
        .j-dot.dropoff { background-color: var(--color-success); }

        .j-point span {
          display: block;
          font-size: 0.7rem;
          color: var(--text-muted);
          font-weight: 700;
        }

        .j-point strong {
          display: block;
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .job-notes-card {
          background-color: rgba(245, 158, 11, 0.06);
          border: 1px dashed rgba(245, 158, 11, 0.2);
          border-radius: 8px;
          padding: 12px;
          display: flex;
          gap: 8px;
          align-items: center;
          font-size: 0.85rem;
          color: #B45309;
        }

        /* HUD Navigation simulator */
        .nav-simulator-hud {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background-color: var(--bg-contrast);
          padding: 20px;
        }

        .hud-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 10px;
          margin-bottom: 12px;
        }

        /* Side stats mini cards */
        .stat-mini-card {
          display: flex;
          flex-direction: column;
          text-align: left;
        }

        .card-header-icon {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-header-icon.bg-success { background-color: var(--color-success); }
        .card-header-icon.bg-primary { background-color: var(--accent-primary); }
        .card-header-icon.bg-warning { background-color: var(--color-warning); }

        .stat-mini-card span {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
        }

        .stat-mini-card h2 {
          font-size: 1.75rem;
          font-weight: 700;
          margin: 2px 0;
        }

        .doc-item {
          padding: 10px 14px;
          background-color: var(--bg-contrast);
          border-radius: 6px;
          border: 1px solid var(--border-color);
        }

        .doc-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
        }

        .training-cta {
          border: 1px dashed var(--border-color);
          border-radius: 8px;
          padding: 16px;
          text-align: left;
        }

        /* Schedule list */
        .schedule-table {
          display: flex;
          flex-direction: column;
        }

        .schedule-header, .schedule-row {
          display: grid;
          grid-template-columns: 140px 1fr 180px 100px;
          padding: 12px 16px;
          align-items: center;
          text-align: left;
        }

        .schedule-header {
          background-color: var(--bg-contrast);
          font-weight: 600;
          border-bottom: 1px solid var(--border-color);
        }

        .schedule-row {
          border-bottom: 1px solid var(--border-color);
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  );
};
