import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import type { Trip } from '../context/SimulationContext';
import { 
  Map, 
  Activity, 
  Pause, 
  Plus
} from 'lucide-react';

export const DispatchCenter: React.FC = () => {
  const { 
    hubs, 
    drivers, 
    trips, 
    logs, 
    assignDriver, 
    simulationSpeed, 
    setSimulationSpeed,
    triggerMockRequest
  } = useSimulation();

  // Filter and Overlay settings
  const [mapOverlay, setMapOverlay] = useState<'standard' | 'routes' | 'heatmap'>('standard');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'assigned' | 'active'>('all');
  const [matchingTripId, setMatchingTripId] = useState<string | null>(null);

  // Filtered trips
  const activeTrips = trips.filter(t => {
    if (t.status === 'completed' || t.status === 'cancelled') return false;
    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending') return t.status === 'pending';
    if (statusFilter === 'assigned') return t.status === 'assigned' || t.status === 'en_route' || t.status === 'arrived';
    if (statusFilter === 'active') return t.status === 'active';
    return true;
  });

  const handleAutoMatch = (trip: Trip) => {
    // Proximity Auto-matching: find nearest available online driver
    const onlineDrivers = drivers.filter(d => d.status === 'online');
    if (onlineDrivers.length === 0) return;

    // Calculate hypot distance
    let nearestDriver = onlineDrivers[0];
    let minDistance = Math.hypot(
      nearestDriver.coords.x - trip.pickupCoords.x, 
      nearestDriver.coords.y - trip.pickupCoords.y
    );

    onlineDrivers.forEach(d => {
      const dist = Math.hypot(d.coords.x - trip.pickupCoords.x, d.coords.y - trip.pickupCoords.y);
      if (dist < minDistance) {
        minDistance = dist;
        nearestDriver = d;
      }
    });

    assignDriver(trip.id, nearestDriver.id);
  };

  return (
    <div className="dispatch-center-container">
      {/* Header Controls */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Command Center</h1>
          <p className="portal-subtitle">Regional Fleet Dispatch & Telemetry Simulation Controls.</p>
        </div>
        <div className="dispatch-actions-hub" style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary btn-sm" onClick={triggerMockRequest}>
            <Plus size={16} />
            <span>Inject Mock Request</span>
          </button>
          
          {/* Timeline Speed Controller */}
          <div className="timeline-speed-controls flex-center">
            <span className="text-xs font-semibold mr-2" style={{ marginRight: '8px', fontSize: '0.75rem' }}>SIM SPEED:</span>
            <button className={`speed-btn ${simulationSpeed === 0 ? 'active' : ''}`} onClick={() => setSimulationSpeed(0)}><Pause size={12} /></button>
            <button className={`speed-btn ${simulationSpeed === 1 ? 'active' : ''}`} onClick={() => setSimulationSpeed(1)}>1x</button>
            <button className={`speed-btn ${simulationSpeed === 5 ? 'active' : ''}`} onClick={() => setSimulationSpeed(5)}>5x</button>
            <button className={`speed-btn ${simulationSpeed === 10 ? 'active' : ''}`} onClick={() => setSimulationSpeed(10)}>10x</button>
          </div>
        </div>
      </div>

      <div className="dispatch-grid">
        {/* Left Column: Requests Queue & Drivers Status */}
        <div className="dispatch-sidebar">
          
          {/* Requests Queue */}
          <div className="card queue-card">
            <div className="card-header flex-between">
              <h3>Active Requests Queue</h3>
              <div className="filter-tabs">
                <button className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
                <button className={`filter-btn ${statusFilter === 'pending' ? 'active' : ''}`} onClick={() => setStatusFilter('pending')}>Pending</button>
                <button className={`filter-btn ${statusFilter === 'active' ? 'active' : ''}`} onClick={() => setStatusFilter('active')}>Active</button>
              </div>
            </div>

            <div className="queue-list">
              {activeTrips.length === 0 ? (
                <div className="empty-state text-center" style={{ padding: '24px 0' }}>
                  <p className="text-muted text-sm">No active ride requests.</p>
                </div>
              ) : (
                activeTrips.map(trip => (
                  <div key={trip.id} className={`queue-item-card ${trip.status === 'pending' ? 'pending-border' : ''}`}>
                    <div className="flex-between">
                      <strong>{trip.riderName}</strong>
                      <span className={`badge ${trip.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                        {trip.status}
                      </span>
                    </div>
                    <div className="queue-item-route mt-2" style={{ marginTop: '8px' }}>
                      <span className="pickup-span">{trip.pickupName}</span>
                      <span className="route-arrow">➔</span>
                      <span className="dest-span">{trip.destName}</span>
                    </div>

                    <div className="queue-item-details mt-2 flex-between" style={{ marginTop: '8px' }}>
                      <span className="text-xs text-muted">Aids: {trip.accessibility.length > 0 ? trip.accessibility.length : 'None'}</span>
                      {trip.status === 'pending' ? (
                        <div className="matching-actions-row" style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-primary btn-xs" onClick={() => handleAutoMatch(trip)}>Auto-Match</button>
                          <button className="btn btn-secondary btn-xs" onClick={() => setMatchingTripId(matchingTripId === trip.id ? null : trip.id)}>Manual</button>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold">Driver: {drivers.find(d => d.id === trip.driverId)?.name.split(' ')[0]}</span>
                      )}
                    </div>

                    {/* Manual Assign Drawer */}
                    {matchingTripId === trip.id && (
                      <div className="manual-assign-drawer mt-3" style={{ marginTop: '12px' }}>
                        <label className="text-xs font-semibold mb-1" style={{ display: 'block' }}>CHOOSE ONLINE FLEET DRIVER</label>
                        <div className="manual-drivers-list">
                          {drivers.filter(d => d.status === 'online').length === 0 ? (
                            <p className="text-xs text-muted">No idle drivers online.</p>
                          ) : (
                            drivers.filter(d => d.status === 'online').map(d => (
                              <button 
                                key={d.id} 
                                className="manual-driver-btn"
                                onClick={() => {
                                  assignDriver(trip.id, d.id);
                                  setMatchingTripId(null);
                                }}
                              >
                                <span>{d.name} ({d.vehicleType})</span>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Online Fleet roster */}
          <div className="card fleet-card mt-6" style={{ marginTop: '24px' }}>
            <h3>Fleet Vehicle Telemetries</h3>
            <div className="fleet-list mt-3" style={{ marginTop: '12px' }}>
              {drivers.map(d => (
                <div key={d.id} className="fleet-member-row flex-between">
                  <div className="flex-center" style={{ gap: '10px' }}>
                    <div className={`status-led ${d.status === 'offline' ? 'offline' : d.status === 'online' ? 'online' : 'busy'}`}></div>
                    <div>
                      <strong>{d.name}</strong>
                      <p className="text-xs text-muted">{d.vehicleName}</p>
                    </div>
                  </div>
                  <span className="badge badge-info" style={{ fontSize: '0.72rem' }}>{d.status}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Simulated Live Map & Activity Log Feed */}
        <div className="dispatch-main-view">
          
          {/* Simulated Map */}
          <div className="card map-canvas-card">
            <div className="card-header flex-between">
              <div className="flex-center" style={{ gap: '8px' }}>
                <Map size={18} color="var(--accent-primary)" />
                <h3>Live Operations Telemetry Map</h3>
              </div>
              
              {/* Map Layer Overlays */}
              <div className="map-layers-switch">
                <button className={`layer-btn ${mapOverlay === 'standard' ? 'active' : ''}`} onClick={() => setMapOverlay('standard')}>Standard</button>
                <button className={`layer-btn ${mapOverlay === 'routes' ? 'active' : ''}`} onClick={() => setMapOverlay('routes')}>Transit Routes</button>
                <button className={`layer-btn ${mapOverlay === 'heatmap' ? 'active' : ''}`} onClick={() => setMapOverlay('heatmap')}>Heatmap View</button>
              </div>
            </div>

            <div className="map-view-box">
              <svg viewBox="0 0 1000 800" className="sim-vector-map">
                {/* Street Grid background representation */}
                <g className="streets-group">
                  <line x1="200" y1="50" x2="200" y2="750" className="map-street" />
                  <line x1="500" y1="50" x2="500" y2="750" className="map-street" />
                  <line x1="800" y1="50" x2="800" y2="750" className="map-street" />
                  <line x1="50" y1="200" x2="950" y2="200" className="map-street" />
                  <line x1="50" y1="500" x2="950" y2="500" className="map-street" />
                  <line x1="50" y1="700" x2="950" y2="700" className="map-street" />

                  <line x1="200" y1="50" x2="200" y2="750" className="map-street-inner" />
                  <line x1="500" y1="50" x2="500" y2="750" className="map-street-inner" />
                  <line x1="800" y1="50" x2="800" y2="750" className="map-street-inner" />
                  <line x1="50" y1="200" x2="950" y2="200" className="map-street-inner" />
                  <line x1="50" y1="500" x2="950" y2="500" className="map-street-inner" />
                  <line x1="50" y1="700" x2="950" y2="700" className="map-street-inner" />
                </g>

                {/* Heatmap Overlay option */}
                {mapOverlay === 'heatmap' && (
                  <g className="heatmap-group" opacity="0.35">
                    {/* Golden Oaks Care Center Hotspot */}
                    <circle cx="200" cy="700" r="140" fill="radial-gradient(circle, #EF4444 0%, transparent 70%)" fillOpacity="0.8" style={{ mixBlendMode: 'multiply' }} />
                    <circle cx="200" cy="700" r="140" fill="#EF4444" filter="blur(20px)" />
                    {/* Mercy Medical Hotspot */}
                    <circle cx="800" cy="300" r="160" fill="#EF4444" filter="blur(24px)" />
                    {/* Community Hub Hotspot */}
                    <circle cx="500" cy="500" r="110" fill="#F59E0B" filter="blur(16px)" />
                  </g>
                )}

                {/* Route Optimizations Paths overlay */}
                {mapOverlay === 'routes' && (
                  <g className="routes-overlay-group" opacity="0.8">
                    {/* Route Corridor lines */}
                    <line x1="200" y1="700" x2="800" y2="300" stroke="#0EA5E9" strokeWidth="8" strokeDasharray="10,5" strokeLinecap="round" opacity="0.4" />
                    <line x1="500" y1="500" x2="300" y2="450" stroke="#14B8A6" strokeWidth="6" strokeDasharray="10,5" strokeLinecap="round" opacity="0.4" />
                  </g>
                )}

                {/* Static Regional Hub Markers */}
                <g className="hubs-markers-group">
                  {hubs.map(hub => (
                    <g key={hub.id} transform={`translate(${hub.coords.x}, ${hub.coords.y})`}>
                      <circle r="14" fill="#FFFFFF" stroke="var(--accent-primary)" strokeWidth="2.5" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.08))" />
                      <circle r="6" fill="var(--accent-primary)" />
                      
                      {/* Interactive pulsing radar ring */}
                      <circle r="22" fill="none" stroke="var(--accent-primary)" strokeWidth="1.5" className="glow-circle" />
                      
                      <text y="-20" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0F172A">
                        {hub.name.split(' ')[0]}
                      </text>
                    </g>
                  ))}
                </g>

                {/* Active Trip Route highlights */}
                {trips.filter(t => t.status === 'assigned' || t.status === 'en_route' || t.status === 'arrived' || t.status === 'active').map(t => {
                  const driver = drivers.find(d => d.id === t.driverId);
                  if (!driver || driver.route.length === 0) return null;
                  
                  // Render paths
                  const points = driver.route.map(pt => `${pt.x},${pt.y}`).join(' ');
                  return (
                    <polyline 
                      key={t.id}
                      points={points}
                      fill="none"
                      stroke="url(#route-grad)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.8"
                    />
                  );
                })}

                <defs>
                  <linearGradient id="route-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0EA5E9" />
                    <stop offset="100%" stopColor="#14B8A6" />
                  </linearGradient>
                </defs>

                {/* Moving Driver Vehicle nodes */}
                <g className="vehicles-markers-group">
                  {drivers.filter(d => d.status !== 'offline').map(d => (
                    <g key={d.id} transform={`translate(${d.coords.x}, ${d.coords.y})`} className="map-vehicle-marker">
                      <circle r="16" fill="var(--text-primary)" filter="drop-shadow(0 3px 6px rgba(0,0,0,0.18))" />
                      
                      {/* Pulsing beacon LED */}
                      <circle r="4" fill={d.activeTripId ? 'var(--color-warning)' : 'var(--color-success)'} />
                      
                      <text y="28" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
                        {d.name.split(' ')[0]}
                      </text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
          </div>

          {/* Activity scrolling terminal log */}
          <div className="card terminal-card mt-6" style={{ marginTop: '24px' }}>
            <div className="card-header flex-between">
              <div className="flex-center" style={{ gap: '8px' }}>
                <Activity size={16} color="var(--accent-secondary)" />
                <h3>Live Operations Audit Terminal</h3>
              </div>
              <span className="text-xs text-muted font-semibold">GPS FEED TICK ACTIVE</span>
            </div>
            
            <div className="terminal-body-feed">
              {logs.slice(0, 10).map(log => (
                <div key={log.id} className="terminal-row">
                  <span className="t-time">[{log.timestamp}]</span>
                  <span className={`t-badge severity-${log.type}`}>{log.role.toUpperCase()}</span>
                  <p className="t-msg">{log.message}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      <style>{`
        .dispatch-center-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .timeline-speed-controls {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 4px 10px;
        }

        .speed-btn {
          background: none;
          border: none;
          padding: 6px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--text-muted);
          cursor: pointer;
          transition: var(--transition-fast);
        }

        .speed-btn:hover, .speed-btn.active {
          color: var(--text-primary);
          background-color: var(--bg-card);
        }

        .speed-btn.active {
          box-shadow: var(--shadow-sm);
          color: var(--accent-primary);
        }

        .dispatch-grid {
          display: grid;
          grid-template-columns: 360px 1fr;
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .dispatch-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Sidebar items */
        .queue-card {
          text-align: left;
        }

        .filter-tabs {
          display: flex;
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          padding: 2px;
        }

        .filter-btn {
          background: none;
          border: none;
          padding: 4px 8px;
          font-size: 0.72rem;
          font-weight: 600;
          color: var(--text-muted);
          cursor: pointer;
          border-radius: 3px;
        }

        .filter-btn.active {
          background-color: var(--bg-card);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }

        .queue-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
          max-height: 400px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .queue-item-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 14px;
          background-color: var(--bg-contrast);
          transition: var(--transition-normal);
        }

        .queue-item-card.pending-border {
          border-left: 4px solid var(--color-warning);
          background-color: var(--bg-card);
        }

        .queue-item-route {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.82rem;
          color: var(--text-primary);
        }

        .pickup-span { font-weight: 600; }
        .dest-span { font-weight: 600; }
        .route-arrow { color: var(--text-muted); font-size: 0.75rem; }

        .btn-xs {
          padding: 4px 8px;
          font-size: 0.75rem;
          border-radius: 4px;
        }

        /* Manual drawer */
        .manual-assign-drawer {
          background-color: var(--bg-contrast);
          border: 1px dashed var(--border-color);
          border-radius: 6px;
          padding: 10px;
        }

        .manual-drivers-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .manual-driver-btn {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          padding: 6px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.75rem;
          text-align: left;
          font-weight: 500;
          transition: var(--transition-fast);
        }

        .manual-driver-btn:hover {
          border-color: var(--accent-primary);
          background-color: rgba(14, 165, 233, 0.04);
        }

        /* Fleet list */
        .fleet-card {
          text-align: left;
        }

        .fleet-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .fleet-member-row {
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border-color);
        }

        .status-led {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-led.online { background-color: var(--color-success); }
        .status-led.busy { background-color: var(--color-warning); }
        .status-led.offline { background-color: var(--text-muted); }

        /* Map styling */
        .map-canvas-card {
          text-align: left;
        }

        .map-layers-switch {
          display: flex;
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 3px;
        }

        .layer-btn {
          background: none;
          border: none;
          padding: 6px 12px;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--text-muted);
          cursor: pointer;
          border-radius: var(--radius-sm);
        }

        .layer-btn.active {
          background-color: var(--bg-card);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }

        .map-view-box {
          background-color: #EDF2F7;
          border-radius: var(--radius-md);
          overflow: hidden;
          height: 520px;
          border: 1px solid var(--border-color);
        }

        .sim-vector-map {
          width: 100%;
          height: 100%;
        }

        /* scrolling logs terminal */
        .terminal-card {
          text-align: left;
        }

        .terminal-body-feed {
          background-color: #0F172A;
          border-radius: var(--radius-md);
          padding: 16px;
          font-family: monospace;
          font-size: 0.8rem;
          color: #94A3B8;
          height: 140px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .terminal-row {
          display: flex;
          gap: 8px;
          align-items: flex-start;
          line-height: 1.4;
        }

        .t-time {
          color: var(--accent-primary);
        }

        .t-badge {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 3px;
          text-transform: uppercase;
        }

        .t-badge.severity-success { background-color: rgba(34, 197, 94, 0.2); color: var(--color-success); }
        .t-badge.severity-info { background-color: rgba(14, 165, 233, 0.2); color: var(--accent-primary); }
        .t-badge.severity-warning { background-color: rgba(245, 158, 11, 0.2); color: var(--color-warning); }
        .t-badge.severity-error { background-color: rgba(239, 68, 68, 0.2); color: var(--color-danger); }

        .t-msg {
          color: #E2E8F0;
        }
      `}</style>
    </div>
  );
};
