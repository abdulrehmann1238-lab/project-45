import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import type { Hub } from '../context/SimulationContext';
import { 
  Check, 
  Compass, 
  Award, 
  Plus, 
  Trash2, 
  Phone,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const RiderPortal: React.FC = () => {
  const { 
    hubs, 
    trips, 
    bookTrip, 
    cancelTrip, 
    portalTab, 
    setPortalTab,
    drivers
  } = useSimulation();

  // Booking Wizard state
  const [bookingStep, setBookingStep] = useState(1); // 1: Locations, 2: Details, 3: Review/Pay, 4: Active Tracking
  const [pickup, setPickup] = useState<Hub | null>(null);
  const [destination, setDestination] = useState<Hub | null>(null);
  const [time, setTime] = useState('10:00 AM');
  const [date, setDate] = useState('Today');
  const [passengerNotes, setPassengerNotes] = useState('');
  const phone = '+1 (555) 304-9214';
  const riderName = 'Clara Henderson';
  const [accessibility, setAccessibility] = useState<string[]>([]);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);

  const toggleAccessibility = (aid: string) => {
    setAccessibility(prev => 
      prev.includes(aid) ? prev.filter(a => a !== aid) : [...prev, aid]
    );
  };

  const handleCreateBooking = () => {
    if (!pickup || !destination) return;
    
    const tripId = bookTrip({
      riderName,
      riderPhone: phone,
      pickupName: pickup.name,
      destName: destination.name,
      pickupCoords: pickup.coords,
      destCoords: destination.coords,
      time,
      date,
      accessibility,
      notes: passengerNotes
    });

    setActiveTripId(tripId);
    
    // Trigger premium confetti celebration!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 }
    });

    setBookingStep(4); // Advance to live tracking
  };

  const currentActiveTrip = trips.find(t => t.id === activeTripId);
  const assignedDriver = currentActiveTrip?.driverId 
    ? drivers.find(d => d.id === currentActiveTrip.driverId) 
    : null;

  return (
    <div className="rider-portal-container">
      {/* Tab Navigation sub-header */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Rider Dashboard</h1>
          <p className="portal-subtitle">Welcome, Clara Henderson. Book and track accessible community transit.</p>
        </div>
        <div className="user-profile-widget">
          <div className="rewards-pill">
            <Award size={16} />
            <span>24 Transit Tokens</span>
          </div>
          <img 
            className="user-avatar" 
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120" 
            alt="Clara avatar" 
          />
        </div>
      </div>

      {portalTab === 'dashboard' && (
        <div className="portal-grid">
          {/* Main Action Card */}
          <div className="grid-main-col">
            <div className="card hero-action-card flex-between">
              <div>
                <h2>Need to travel today?</h2>
                <p>Book wheelchair-accessible vans, group shuttles, or electric sedans with qualified drivers.</p>
                <button className="btn btn-accent mt-4" style={{ marginTop: '16px' }} onClick={() => setPortalTab('book-trip')}>
                  <span>Book New Transport</span>
                  <Plus size={16} />
                </button>
              </div>
              <div className="hero-action-graphic">
                <Compass size={80} color="rgba(14, 165, 233, 0.15)" />
              </div>
            </div>

            {/* Upcoming Trips list */}
            <div className="card mt-6" style={{ marginTop: '24px' }}>
              <div className="card-header flex-between">
                <h3>Scheduled Bookings</h3>
                <span className="badge badge-info">{trips.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length} Active</span>
              </div>
              
              <div className="trips-list">
                {trips.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length === 0 ? (
                  <div className="empty-trips flex-center">
                    <p>No upcoming schedules. Book your transit above.</p>
                  </div>
                ) : (
                  trips.filter(t => t.status !== 'completed' && t.status !== 'cancelled').map(t => {
                    const tDriver = t.driverId ? drivers.find(d => d.id === t.driverId) : null;
                    return (
                      <div key={t.id} className="trip-item-card">
                        <div className="trip-details">
                          <div className="trip-route">
                            <span className="dot-pickup"></span>
                            <strong>{t.pickupName}</strong>
                            <span className="route-arrow-span">➔</span>
                            <span className="dot-dest"></span>
                            <strong>{t.destName}</strong>
                          </div>
                          <div className="trip-meta">
                            <span>Date: {t.date}</span>
                            <span>Time: {t.time}</span>
                            {t.accessibility.length > 0 && (
                              <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>Accessible Support</span>
                            )}
                          </div>
                          {tDriver && (
                            <div className="trip-assigned-driver">
                              <img className="driver-sm-avatar" src={tDriver.avatar} alt="" />
                              <div>
                                <p className="text-sm font-semibold">{tDriver.name}</p>
                                <p className="text-xs text-muted">{tDriver.vehicleName} ({tDriver.vehiclePlate})</p>
                              </div>
                              <span className="badge badge-success ml-auto" style={{ marginLeft: 'auto' }}>En Route</span>
                            </div>
                          )}
                        </div>
                        <div className="trip-actions">
                          <button className="btn btn-secondary btn-sm" onClick={() => {
                            setActiveTripId(t.id);
                            setBookingStep(4);
                            setPortalTab('book-trip');
                          }}>Track</button>
                          <button className="btn btn-link text-danger" onClick={() => cancelTrip(t.id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Stats column */}
          <div className="grid-side-col">
            <div className="card">
              <h3>Accessibility Profile</h3>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Configure requirements permanently synced with bookings.</p>
              <div className="profile-options-list">
                <div className="checkbox-group">
                  <input type="checkbox" className="form-checkbox" defaultChecked />
                  <span>Wheelchair Lift / Ramp Support</span>
                </div>
                <div className="checkbox-group mt-2" style={{ marginTop: '10px' }}>
                  <input type="checkbox" className="form-checkbox" defaultChecked />
                  <span>Passenger boarding assistance</span>
                </div>
                <div className="checkbox-group mt-2" style={{ marginTop: '10px' }}>
                  <input type="checkbox" className="form-checkbox" />
                  <span>Service Animal accessibility</span>
                </div>
              </div>
            </div>

            <div className="card mt-6" style={{ marginTop: '24px' }}>
              <h3>Community Rewards</h3>
              <div className="rewards-display text-center" style={{ padding: '20px 0' }}>
                <span className="rewards-points">24</span>
                <h4>Tokens Accrued</h4>
                <p className="text-xs text-muted">Complete courses or donate mileage vouchers to unlock transport vouchers.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {portalTab === 'book-trip' && (
        <div className="card booking-wizard-card">
          <div className="wizard-progress-bar">
            <div className={`wizard-step ${bookingStep >= 1 ? 'active' : ''}`}>1. Route</div>
            <div className={`wizard-step ${bookingStep >= 2 ? 'active' : ''}`}>2. Requirements</div>
            <div className={`wizard-step ${bookingStep >= 3 ? 'active' : ''}`}>3. Checkout</div>
            <div className={`wizard-step ${bookingStep >= 4 ? 'active' : ''}`}>4. Live Tracking</div>
          </div>

          {/* STEP 1: ROUTE SELECTION */}
          {bookingStep === 1 && (
            <div className="wizard-body fade-in">
              <h3>Select Pick-up & Destination</h3>
              <p className="text-muted mb-6" style={{ marginBottom: '24px' }}>Select community health clinic or residential hubs.</p>
              
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">PICK-UP LOCATION</label>
                  <select 
                    className="form-select"
                    value={pickup?.id || ''}
                    onChange={(e) => setPickup(hubs.find(h => h.id === e.target.value) || null)}
                  >
                    <option value="">-- Choose Pickup Hub --</option>
                    {hubs.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                  {pickup && <p className="text-xs text-muted mt-1" style={{ marginTop: '4px' }}>Address: {pickup.address}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">DESTINATION HUB</label>
                  <select 
                    className="form-select"
                    value={destination?.id || ''}
                    onChange={(e) => setDestination(hubs.find(h => h.id === e.target.value) || null)}
                  >
                    <option value="">-- Choose Destination Hub --</option>
                    {hubs.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                  {destination && <p className="text-xs text-muted mt-1" style={{ marginTop: '4px' }}>Address: {destination.address}</p>}
                </div>
              </div>

              <div className="grid-2 mt-4" style={{ marginTop: '16px' }}>
                <div className="form-group">
                  <label className="form-label">SCHEDULE DATE</label>
                  <select className="form-select" value={date} onChange={(e) => setDate(e.target.value)}>
                    <option value="Today">Today</option>
                    <option value="Tomorrow">Tomorrow</option>
                    <option value="Next Monday">Next Monday</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">DEPARTURE TIME</label>
                  <input type="text" className="form-input" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>

              <div className="wizard-actions flex-between" style={{ marginTop: '32px' }}>
                <button className="btn btn-secondary" onClick={() => setPortalTab('dashboard')}>Cancel</button>
                <button className="btn btn-primary" disabled={!pickup || !destination} onClick={() => setBookingStep(2)}>
                  <span>Accessibility Options</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: ACCESSIBILITY OPTIONS */}
          {bookingStep === 2 && (
            <div className="wizard-body fade-in">
              <h3>Specify Assistance Requirements</h3>
              <p className="text-muted mb-6" style={{ marginBottom: '24px' }}>Identify physical aids to dispatch a compatible vehicle.</p>
              
              <div className="accessibility-selection-grid">
                {[
                  'Wheelchair ramp', 
                  'Passenger assistance', 
                  'Low-step entry', 
                  'Service Animal friendly',
                  'Oxygen tank companion'
                ].map(aid => (
                  <div 
                    key={aid} 
                    className={`aid-selection-card ${accessibility.includes(aid) ? 'selected' : ''}`}
                    onClick={() => toggleAccessibility(aid)}
                  >
                    <div className="aid-checkbox">
                      {accessibility.includes(aid) && <Check size={14} color="#FFF" />}
                    </div>
                    <span>{aid}</span>
                  </div>
                ))}
              </div>

              <div className="form-group mt-6" style={{ marginTop: '24px' }}>
                <label className="form-label">ADDITIONAL PICK-UP COMMENTS FOR THE VOLUNTEER DRIVER</label>
                <textarea 
                  className="form-input" 
                  rows={3} 
                  placeholder="e.g. Will be waiting inside main foyer, wearing blue coat..."
                  value={passengerNotes}
                  onChange={(e) => setPassengerNotes(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className="wizard-actions flex-between" style={{ marginTop: '32px' }}>
                <button className="btn btn-secondary" onClick={() => setBookingStep(1)}>Back</button>
                <button className="btn btn-primary" onClick={() => setBookingStep(3)}>
                  <span>Review Booking</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & PAYMENT SIMULATION */}
          {bookingStep === 3 && pickup && destination && (
            <div className="wizard-body fade-in">
              <h3>Review and Confirm Booking</h3>
              <p className="text-muted mb-6" style={{ marginBottom: '24px' }}>Check route parameters. Under local community funding, accessible rides are covered.</p>
              
              <div className="invoice-preview-card">
                <div className="invoice-row">
                  <span>Passenger Name</span>
                  <strong>{riderName}</strong>
                </div>
                <div className="invoice-row">
                  <span>Transit Route</span>
                  <strong>{pickup.name} ➔ {destination.name}</strong>
                </div>
                <div className="invoice-row">
                  <span>Schedule</span>
                  <strong>{date} at {time}</strong>
                </div>
                <div className="invoice-row">
                  <span>Requested Assistance</span>
                  <strong>{accessibility.length > 0 ? accessibility.join(', ') : 'None'}</strong>
                </div>
                <div className="invoice-row invoice-total">
                  <span>Ride Fare Cost</span>
                  <strong>{accessibility.length > 0 ? '$0.00 (Grants Funded)' : '$3.50'}</strong>
                </div>
              </div>

              <div className="wizard-actions flex-between" style={{ marginTop: '32px' }}>
                <button className="btn btn-secondary" onClick={() => setBookingStep(2)}>Back</button>
                <button className="btn btn-accent" onClick={handleCreateBooking}>
                  <span>Confirm and Schedule Trip</span>
                  <Check size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: LIVE SIMULATOR RIDE TRACKING */}
          {bookingStep === 4 && (
            <div className="wizard-body fade-in">
              <div className="live-tracking-layout">
                <div className="tracking-info-sidebar">
                  <h3>Booking Dispatched</h3>
                  
                  {currentActiveTrip?.status === 'pending' ? (
                    <div className="tracking-loading-status mt-4" style={{ marginTop: '16px' }}>
                      <span className="live-ping"></span>
                      <h4>Awaiting Dispatcher Match...</h4>
                      <p className="text-xs text-muted">Your booking has entered the command queue. Swapping to the <strong>Dispatcher perspective</strong> in the menu allows you to assign a driver to this trip in real-time!</p>
                    </div>
                  ) : (
                    <div className="tracking-driver-card mt-4" style={{ marginTop: '16px' }}>
                      <h4 className="text-xs font-semibold text-muted">ASSIGNED VEHICLE</h4>
                      <div className="flex-between mt-2" style={{ marginTop: '8px' }}>
                        <div>
                          <h3>{assignedDriver?.name}</h3>
                          <p>{assignedDriver?.vehicleName}</p>
                          <span className="badge badge-success mt-1" style={{ marginTop: '4px' }}>{currentActiveTrip?.status}</span>
                        </div>
                        {assignedDriver && (
                          <img className="driver-avatar-md" src={assignedDriver.avatar} alt="" />
                        )}
                      </div>
                      <div className="driver-phone-box mt-3" style={{ marginTop: '12px' }}>
                        <Phone size={14} />
                        <span>{assignedDriver?.phone}</span>
                      </div>
                    </div>
                  )}

                  <div className="route-parameters-details mt-6" style={{ marginTop: '24px' }}>
                    <div className="param-item">
                      <span>PICKUP</span>
                      <strong>{pickup?.name}</strong>
                    </div>
                    <div className="param-item">
                      <span>DESTINATION</span>
                      <strong>{destination?.name}</strong>
                    </div>
                  </div>

                  <button className="btn btn-secondary mt-6 w-full" style={{ marginTop: '24px', width: '100%' }} onClick={() => {
                    setPortalTab('dashboard');
                    setBookingStep(1);
                  }}>Return to Rider Dashboard</button>
                </div>

                {/* SVG Route tracking path map */}
                <div className="tracking-map-canvas">
                  <svg viewBox="0 0 1000 800" className="tracking-map-svg">
                    {/* Grid streets */}
                    <line x1="200" y1="50" x2="200" y2="750" stroke="#CBD5E1" strokeWidth="6" />
                    <line x1="500" y1="50" x2="500" y2="750" stroke="#CBD5E1" strokeWidth="8" />
                    <line x1="800" y1="50" x2="800" y2="750" stroke="#CBD5E1" strokeWidth="6" />
                    
                    <line x1="50" y1="200" x2="950" y2="200" stroke="#CBD5E1" strokeWidth="6" />
                    <line x1="50" y1="500" x2="950" y2="500" stroke="#CBD5E1" strokeWidth="8" />
                    <line x1="50" y1="700" x2="950" y2="700" stroke="#CBD5E1" strokeWidth="6" />

                    {/* Pickup Node */}
                    {pickup && (
                      <g transform={`translate(${pickup.coords.x}, ${pickup.coords.y})`}>
                        <circle r="22" fill="rgba(14, 165, 233, 0.18)" className="glow-circle" />
                        <circle r="10" fill="#0EA5E9" />
                        <text y="-28" textAnchor="middle" fontWeight="bold" fontSize="18" fill="#0F172A">Pickup</text>
                      </g>
                    )}

                    {/* Destination Node */}
                    {destination && (
                      <g transform={`translate(${destination.coords.x}, ${destination.coords.y})`}>
                        <circle r="22" fill="rgba(34, 197, 94, 0.18)" className="glow-circle" />
                        <circle r="10" fill="#22C55E" />
                        <text y="-28" textAnchor="middle" fontWeight="bold" fontSize="18" fill="#0F172A">Dropoff</text>
                      </g>
                    )}

                    {/* Moving assigned driver dot */}
                    {assignedDriver && (
                      <g transform={`translate(${assignedDriver.coords.x}, ${assignedDriver.coords.y})`}>
                        <circle r="14" fill="#FFFFFF" filter="drop-shadow(0 2px 5px rgba(0,0,0,0.15))" />
                        <circle r="8" fill="#0EA5E9" className="glow-circle" />
                        <circle r="4" fill="#0EA5E9" />
                      </g>
                    )}
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {portalTab === 'history' && (
        <div className="card">
          <h3>Past Trips History</h3>
          <p className="text-muted mb-4" style={{ marginBottom: '16px' }}>Detailed record of completed transportation appointments.</p>
          
          <div className="trips-history-table">
            <div className="table-header-row">
              <span>Date</span>
              <span>Route</span>
              <span>Driver</span>
              <span>Status</span>
              <span>Fare</span>
            </div>
            {trips.filter(t => t.status === 'completed' || t.status === 'cancelled').map(t => (
              <div key={t.id} className="table-data-row">
                <span>{t.date}</span>
                <strong>{t.pickupName} ➔ {t.destName}</strong>
                <span>{drivers.find(d => d.id === t.driverId)?.name || 'N/A'}</span>
                <span className={`badge ${t.status === 'completed' ? 'badge-success' : 'badge-danger'}`}>{t.status}</span>
                <strong>{t.cost === 0 ? 'Funded' : `$${t.cost.toFixed(2)}`}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .rider-portal-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .rewards-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 14px;
          background-color: rgba(245, 158, 11, 0.08);
          color: var(--color-warning);
          font-weight: 600;
          font-size: 0.82rem;
          border-radius: var(--radius-full);
          border: 1px solid rgba(245, 158, 11, 0.15);
        }

        .hero-action-card {
          background: linear-gradient(135deg, rgba(14, 165, 233, 0.04) 0%, rgba(20, 184, 166, 0.02) 100%);
          border-color: rgba(14, 165, 233, 0.15);
        }

        .hero-action-card h2 {
          font-size: 1.5rem;
          margin-bottom: 8px;
        }

        .hero-action-card p {
          max-width: 520px;
          font-size: 0.95rem;
          color: var(--text-secondary);
        }

        .empty-trips {
          height: 120px;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .trip-item-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          background-color: var(--bg-contrast);
        }

        .trip-route {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          color: var(--text-primary);
          margin-bottom: 6px;
        }

        .dot-pickup { width: 8px; height: 8px; background-color: var(--accent-primary); border-radius: 50%; }
        .dot-dest { width: 8px; height: 8px; background-color: var(--color-success); border-radius: 50%; }
        .route-arrow-span { color: var(--text-muted); font-size: 0.8rem; }

        .trip-meta {
          display: flex;
          gap: 16px;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .trip-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .trip-assigned-driver {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px dashed var(--border-color);
          width: 100%;
        }

        .driver-sm-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
        }

        /* Sidebar profile checks */
        .profile-options-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }

        .rewards-points {
          font-family: var(--font-display);
          font-size: 3rem;
          font-weight: 800;
          color: var(--color-warning);
          line-height: 1;
        }

        /* Booking Wizard */
        .wizard-progress-bar {
          display: flex;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
          margin-bottom: 28px;
        }

        .wizard-step {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-muted);
          position: relative;
        }

        .wizard-step.active {
          color: var(--accent-primary);
        }

        .accessibility-selection-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px;
        }

        @media (max-width: 640px) {
          .accessibility-selection-grid {
            grid-template-columns: 1fr;
          }
        }

        .aid-selection-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: var(--transition-fast);
          background-color: var(--bg-contrast);
        }

        .aid-selection-card:hover {
          border-color: var(--accent-primary);
          background-color: var(--bg-card);
        }

        .aid-selection-card.selected {
          border-color: var(--accent-primary);
          background-color: rgba(14, 165, 233, 0.04);
          font-weight: 600;
          color: var(--text-primary);
        }

        .aid-checkbox {
          width: 20px;
          height: 20px;
          border: 1px solid var(--border-color);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #FFF;
        }

        .aid-selection-card.selected .aid-checkbox {
          background-color: var(--accent-primary);
          border-color: var(--accent-primary);
        }

        /* Invoice Preview */
        .invoice-preview-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 24px;
          background-color: var(--bg-contrast);
          display: flex;
          flex-direction: column;
          gap: 14px;
          max-width: 500px;
        }

        .invoice-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(226, 232, 240, 0.6);
        }

        .invoice-total {
          border-bottom: none;
          padding-bottom: 0;
          padding-top: 10px;
          font-size: 1.1rem;
          color: var(--text-primary);
        }

        /* Live Tracking Layout */
        .live-tracking-layout {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 32px;
          min-height: 480px;
        }

        @media (max-width: 768px) {
          .live-tracking-layout {
            grid-template-columns: 1fr;
          }
        }

        .tracking-info-sidebar {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 24px;
          display: flex;
          flex-direction: column;
        }

        .tracking-loading-status {
          text-align: center;
          padding: 24px 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .tracking-driver-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
        }

        .driver-avatar-md {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
        }

        .driver-phone-box {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          color: var(--text-muted);
          background-color: var(--bg-contrast);
          padding: 8px 12px;
          border-radius: 6px;
        }

        .route-parameters-details {
          display: flex;
          flex-direction: column;
          gap: 12px;
          border-top: 1px solid var(--border-color);
          padding-top: 16px;
        }

        .param-item span {
          font-size: 0.7rem;
          color: var(--text-muted);
          font-weight: 700;
        }

        .param-item strong {
          display: block;
          font-size: 0.88rem;
          color: var(--text-primary);
        }

        .tracking-map-canvas {
          background-color: #EDF2F7;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          overflow: hidden;
          position: relative;
        }

        .tracking-map-svg {
          width: 100%;
          height: 100%;
        }

        /* History Table */
        .trips-history-table {
          display: flex;
          flex-direction: column;
        }

        .table-header-row, .table-data-row {
          display: grid;
          grid-template-columns: 120px 1fr 140px 120px 100px;
          padding: 14px 16px;
          align-items: center;
          text-align: left;
        }

        .table-header-row {
          background-color: var(--bg-contrast);
          font-weight: 600;
          font-size: 0.82rem;
          color: var(--text-primary);
          border-bottom: 1px solid var(--border-color);
        }

        .table-data-row {
          border-bottom: 1px solid var(--border-color);
          font-size: 0.88rem;
        }
      `}</style>
    </div>
  );
};
