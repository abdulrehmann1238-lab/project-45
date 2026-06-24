import React, { useState, useEffect } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { 
  ArrowRight, 
  Map, 
  Activity,
  Calendar,
  Compass,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { metrics, setActivePage, setActiveRole, setPortalTab, hubs } = useSimulation();
  
  // Parallax mouse position
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [activeStep, setActiveStep] = useState(0);
  const [previewRole, setPreviewRole] = useState<'rider' | 'driver' | 'dispatcher' | 'admin'>('dispatcher');

  // Animated numbers
  const [tripsCounter, setTripsCounter] = useState(0);
  const [ridersCounter, setRidersCounter] = useState(0);
  const [driversCounter, setDriversCounter] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX - window.innerWidth / 2) / 40,
        y: (e.clientY - window.innerHeight / 2) / 40
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Increment counters on mount
  useEffect(() => {
    const duration = 2000;
    const steps = 50;
    const intervalTime = duration / steps;
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount++;
      setTripsCounter(Math.floor((metrics.tripsCount / steps) * stepCount));
      setRidersCounter(Math.floor((metrics.ridersCount / steps) * stepCount));
      setDriversCounter(Math.floor((metrics.driversCount / steps) * stepCount));

      if (stepCount >= steps) {
        setTripsCounter(metrics.tripsCount);
        setRidersCounter(metrics.ridersCount);
        setDriversCounter(metrics.driversCount);
        clearInterval(timer);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [metrics]);

  const flowSteps = [
    { title: 'Request Ride', desc: 'Rider requests accessible transport with specific aid requirements via mobile or organization booking.', icon: Calendar },
    { title: 'Intelligent Dispatch', desc: 'System parses scheduling constraints, wheelchair capacity, and vehicle proximity.', icon: Compass },
    { title: 'Route Optimization', desc: 'Algorithms match multiple community riders along adjacent routes to maximize vehicle utilization.', icon: Map },
    { title: 'Driver Assignment', desc: 'Turn-by-turn routing and passenger profiles are seamlessly synced to the driver portal.', icon: ShieldCheck },
    { title: 'Safe Pickup', desc: 'Driver receives passenger details and special assistance requirements on arrival.', icon: Clock },
    { title: 'Trip Completion', desc: 'Ride wraps up. Reporting dashboards automatically update funding claims & carbon metrics.', icon: CheckCircle2 }
  ];

  const handleStartExplore = () => {
    setActivePage('auth');
  };

  const handleBookShortcut = () => {
    // Quick shortcut directly into Rider Booking Portal
    setActiveRole('Rider');
    setActivePage('portal');
    setPortalTab('book-trip');
  };

  return (
    <div className="landing-wrapper">
      {/* Premium Header Navigation */}
      <header className="landing-nav">
        <div className="container landing-nav-container">
          <div className="nav-logo">
            <div className="logo-indicator"></div>
            <span>COMMUNILINK</span>
          </div>
          <nav className="nav-links">
            <a href="#problem">The Gap</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#preview">Platform Preview</a>
            <a href="#impact">Our Impact</a>
          </nav>
          <div className="nav-actions">
            <button className="btn btn-secondary btn-sm" onClick={handleStartExplore}>Sign In</button>
            <button className="btn btn-primary btn-sm" onClick={handleBookShortcut}>Book Transit</button>
          </div>
        </div>
      </header>

      {/* SECTION 1: IMMERSIVE HERO */}
      <section className="hero-section">
        <div className="container hero-container">
          <div className="hero-content">
            <div className="hero-tag">
              <Sparkles size={14} color="var(--accent-primary)" />
              <span>Next-Gen Community Mobility Ecosystem</span>
            </div>
            <h1 className="hero-title">
              Community Transport <br />
              <span className="text-gradient-accent">Reimagined.</span>
            </h1>
            <p className="hero-subtitle">
              A premium, intelligent operating network connecting riders, volunteer drivers, dispatch centers, and community organizations through one unified transit infrastructure.
            </p>
            <div className="hero-buttons">
              <button className="btn btn-accent btn-lg" onClick={handleBookShortcut}>
                <span>Book Transport</span>
                <ArrowRight size={18} />
              </button>
              <button className="btn btn-secondary btn-lg" onClick={handleStartExplore}>
                <span>Explore Platform Perspecitives</span>
              </button>
            </div>
          </div>

          {/* Interactive SVG Route Grid with Parallax Mouse Move */}
          <div 
            className="hero-graphic" 
            style={{ 
              transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
              transition: 'transform 0.1s ease-out'
            }}
          >
            <div className="hero-card-layer-back"></div>
            <div className="hero-card-layer-main">
              <div className="hero-map-title">
                <Activity size={16} color="var(--accent-primary)" />
                <span>Live Telemetry Grid</span>
                <span className="live-ping"></span>
              </div>
              <svg viewBox="0 0 500 350" className="hero-network-map">
                {/* Street Lines */}
                <line x1="80" y1="50" x2="420" y2="50" stroke="#E2E8F0" strokeWidth="3" strokeDasharray="4,4" />
                <line x1="80" y1="180" x2="420" y2="180" stroke="#E2E8F0" strokeWidth="4" />
                <line x1="80" y1="300" x2="420" y2="300" stroke="#E2E8F0" strokeWidth="3" strokeDasharray="4,4" />
                
                <line x1="120" y1="50" x2="120" y2="300" stroke="#E2E8F0" strokeWidth="3" />
                <line x1="250" y1="50" x2="250" y2="300" stroke="#E2E8F0" strokeWidth="5" opacity="0.7" />
                <line x1="380" y1="50" x2="380" y2="300" stroke="#E2E8F0" strokeWidth="3" />

                {/* Animated active route */}
                <path
                  d="M 120,300 L 120,180 L 380,180 L 380,50"
                  fill="none"
                  stroke="url(#hero-gradient)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="hero-anim-path"
                />

                {/* Vehicle dots traveling */}
                <circle r="6" fill="#0EA5E9" className="hero-car-dot">
                  <animateMotion
                    path="M 120,300 L 120,180 L 380,180 L 380,50"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </circle>

                <linearGradient id="hero-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0EA5E9" />
                  <stop offset="100%" stopColor="#14B8A6" />
                </linearGradient>

                {/* Pulsing Nodes */}
                <g className="hero-map-nodes">
                  {/* Clinic Hub */}
                  <g transform="translate(120, 300)">
                    <circle r="12" fill="rgba(14, 165, 233, 0.15)" className="glow-circle" />
                    <circle r="6" fill="#0EA5E9" />
                  </g>
                  {/* Senior Oaks Hub */}
                  <g transform="translate(120, 180)">
                    <circle r="12" fill="rgba(14, 165, 233, 0.15)" className="glow-circle" />
                    <circle r="6" fill="#0EA5E9" />
                  </g>
                  {/* Medical Hub */}
                  <g transform="translate(380, 180)">
                    <circle r="12" fill="rgba(20, 184, 166, 0.15)" className="glow-circle" />
                    <circle r="6" fill="#14B8A6" />
                  </g>
                  {/* Community Center */}
                  <g transform="translate(380, 50)">
                    <circle r="12" fill="rgba(20, 184, 166, 0.15)" className="glow-circle" />
                    <circle r="6" fill="#14B8A6" />
                  </g>
                  {/* Transit Hub */}
                  <g transform="translate(250, 180)">
                    <circle r="16" fill="rgba(245, 158, 11, 0.15)" className="glow-circle" />
                    <circle r="7" fill="#F59E0B" />
                  </g>
                </g>
              </svg>
              
              <div className="hero-graphic-stats">
                <div className="h-stat-card">
                  <h4>84 Vehicles</h4>
                  <p>Active and Online</p>
                </div>
                <div className="h-stat-card">
                  <h4>12.4m Wait</h4>
                  <p>Average dispatch latency</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE PROBLEM (SCROLL STORYTELLING) */}
      <section className="problem-section" id="problem">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-tag">Critical Challenges</span>
            <h2 className="section-title">The Community Transit Deficit</h2>
            <p className="subheadline margin-auto">
              Traditional dispatch platforms build solutions for dense commercial hubs. Community transport requires a specialized, human-centered approach.
            </p>
          </div>

          <div className="problem-grid">
            <div className="problem-card">
              <div className="p-num">80%</div>
              <h3>Accessibility Isolation</h3>
              <p>Of senior and low-income residents in suburban areas rely on neighbors for basic healthcare trips, lacking access to wheelchair-suited options.</p>
            </div>
            <div className="problem-card">
              <div className="p-num">55%</div>
              <h3>Paper-Log Backlogs</h3>
              <p>Of community care transport relies on handwritten trip rosters. This leads to massive dispatch delays, route gaps, and scheduling overlaps.</p>
            </div>
            <div className="problem-card">
              <div className="p-num">40%</div>
              <h3>Funding Leakage</h3>
              <p>Of local government grants are underutilized due to fragmented auditing systems and inability to accurately document ride completion records.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section className="how-section" id="how-it-works">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-tag">Operational flow</span>
            <h2 className="section-title">An Interconnected Transit Engine</h2>
            <p className="subheadline margin-auto">
              From initial dispatch request to automated compliance reports, experience a completely synchronized transit workflow.
            </p>
          </div>

          <div className="how-interactive-grid">
            <div className="how-steps-list">
              {flowSteps.map((stepData, index) => {
                return (
                  <div 
                    key={index} 
                    className={`how-step-item ${activeStep === index ? 'active' : ''}`}
                    onClick={() => setActiveStep(index)}
                  >
                    <div className="step-num">{index + 1}</div>
                    <div className="step-text">
                      <h4>{stepData.title}</h4>
                      <p>{stepData.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="how-visual-canvas">
              <div className="canvas-header">
                <span className="visual-indicator-ping"></span>
                <span>Active Cycle Simulator — Step {activeStep + 1}</span>
              </div>
              <div className="canvas-body flex-center">
                <div className="flow-visual-card">
                  {activeStep === 0 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><Calendar size={32} color="var(--accent-primary)" /></div>
                      <h3>Passenger Request</h3>
                      <p className="v-detail">Rider Clara Henderson books a trip to Mercy Medical Center. Wheelchair Ramp assistance requested.</p>
                      <div className="v-mock-tag">Accessibility Profile Synced</div>
                    </div>
                  )}
                  {activeStep === 1 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><Compass size={32} color="var(--color-warning)" /></div>
                      <h3>Automated Matching</h3>
                      <p className="v-detail">Engine parses 84 active vehicles. Selects Arthur Pendelton's Accessible Van based on capabilities and proximity.</p>
                      <div className="v-mock-tag warning">Analyzing availability...</div>
                    </div>
                  )}
                  {activeStep === 2 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><Map size={32} color="var(--accent-secondary)" /></div>
                      <h3>Route Cohesion</h3>
                      <p className="v-detail">The optimizer layers Clara's booking with another passenger along Avenue 2 to cut transit CO2 by 38%.</p>
                      <div className="v-mock-tag success">Route Optimized</div>
                    </div>
                  )}
                  {activeStep === 3 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><ShieldCheck size={32} color="var(--text-primary)" /></div>
                      <h3>Driver Notification</h3>
                      <p className="v-detail">Shift schedule and turn-by-turn path dispatched. Driver's mobile phone signals a new active ride assignment.</p>
                      <div className="v-mock-tag">Dispatched via WebSockets</div>
                    </div>
                  )}
                  {activeStep === 4 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><Clock size={32} color="var(--accent-primary)" /></div>
                      <h3>Assisted Arrival</h3>
                      <p className="v-detail">Driver arrives at Golden Oaks Senior Living. CommuniLink maps exact passenger pick-up instructions.</p>
                      <div className="v-mock-tag warning">Driver Arrived</div>
                    </div>
                  )}
                  {activeStep === 5 && (
                    <div className="v-card-content fade-in">
                      <div className="v-card-icon"><CheckCircle2 size={32} color="var(--color-success)" /></div>
                      <h3>Trip Finalized</h3>
                      <p className="v-detail">Passenger safely dropped off. Digital invoice submitted. Fleet stats instantly aggregate in the dashboard.</p>
                      <div className="v-mock-tag success">Completed & Logged</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: LIVE PLATFORM PREVIEW */}
      <section className="preview-section" id="preview">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-tag">Interactive Preview</span>
            <h2 className="section-title">Four Dashboards. One Unified Network.</h2>
            <p className="subheadline margin-auto">
              Simulate the workspace of every critical stakeholder. Select an interface below to examine our premium layout design.
            </p>
          </div>

          <div className="preview-tabs">
            <button className={`preview-tab-btn ${previewRole === 'dispatcher' ? 'active' : ''}`} onClick={() => setPreviewRole('dispatcher')}>Dispatch Command Center</button>
            <button className={`preview-tab-btn ${previewRole === 'rider' ? 'active' : ''}`} onClick={() => setPreviewRole('rider')}>Rider App</button>
            <button className={`preview-tab-btn ${previewRole === 'driver' ? 'active' : ''}`} onClick={() => setPreviewRole('driver')}>Driver Hub</button>
            <button className={`preview-tab-btn ${previewRole === 'admin' ? 'active' : ''}`} onClick={() => setPreviewRole('admin')}>Platform Admin</button>
          </div>

          <div className="preview-display-card">
            {previewRole === 'dispatcher' && (
              <div className="preview-screenshot fade-in">
                <div className="screenshot-sidebar">
                  <div className="s-logo">CL</div>
                  <div className="s-nav-item active">Live Maps</div>
                  <div className="s-nav-item">Riders Queue</div>
                  <div className="s-nav-item">Drivers Fleet</div>
                  <div className="s-nav-item">System Log</div>
                </div>
                <div className="screenshot-body">
                  <div className="screenshot-header">
                    <h4>Operations Command Center</h4>
                    <span className="s-badge green">Simulation Active</span>
                  </div>
                  <div className="screenshot-grid">
                    <div className="s-main-panel">
                      <div className="s-mock-map flex-center">
                        <span>[ Interactive Simulated Telemetry Map - Drag & Zoom Enabled ]</span>
                      </div>
                    </div>
                    <div className="s-side-panel">
                      <div className="s-stat-row">
                        <span>Active Trips</span>
                        <strong>4 Rides</strong>
                      </div>
                      <div className="s-stat-row">
                        <span>Available Drivers</span>
                        <strong>6 Online</strong>
                      </div>
                      <div className="s-activity-list">
                        <div className="s-activity-item">Arthur Pendelton accepted Clara H.</div>
                        <div className="s-activity-item">New ride requested from Library.</div>
                        <div className="s-activity-item">Maria S. arrived at Clinic.</div>
                      </div>
                    </div>
                  </div>
                  <div className="screenshot-footer">
                    <button className="btn btn-accent btn-sm" onClick={() => {
                      setActiveRole('Dispatcher');
                      setActivePage('portal');
                      setPortalTab('dashboard');
                    }}>Launch Live Dispatch Portal <ArrowUpRight size={14} /></button>
                  </div>
                </div>
              </div>
            )}

            {previewRole === 'rider' && (
              <div className="preview-screenshot fade-in">
                <div className="screenshot-body">
                  <div className="rider-screenshot-header">
                    <div className="rider-profile-row">
                      <div className="rider-s-avatar"></div>
                      <div>
                        <h4>Clara Henderson</h4>
                        <p>Rider Member</p>
                      </div>
                    </div>
                    <span className="rider-rewards-tag">24 Rewards Points</span>
                  </div>
                  <div className="rider-booking-widget">
                    <h4>Book Accessible Ride</h4>
                    <div className="mock-input-row">
                      <span className="mock-label">Pickup:</span>
                      <span className="mock-val">Golden Oaks Senior Living</span>
                    </div>
                    <div className="mock-input-row">
                      <span className="mock-label">Destination:</span>
                      <span className="mock-val">Mercy Medical Center</span>
                    </div>
                    <div className="mock-checkbox-row">
                      <span className="mock-checkbox-box checked">✓</span>
                      <span>Requires Wheelchair Ramp Support</span>
                    </div>
                    <button className="btn btn-accent btn-full btn-sm" onClick={() => {
                      setActiveRole('Rider');
                      setActivePage('portal');
                      setPortalTab('book-trip');
                    }}>Launch Live Rider Portal <ArrowUpRight size={14} /></button>
                  </div>
                </div>
              </div>
            )}

            {previewRole === 'driver' && (
              <div className="preview-screenshot fade-in">
                <div className="screenshot-body">
                  <div className="driver-screenshot-header">
                    <h4>Maria Santos</h4>
                    <span className="driver-status-dot online">Online</span>
                  </div>
                  <div className="driver-shifts-grid">
                    <div className="driver-shift-card">
                      <span>Assigned Shift</span>
                      <h3>08:00 AM - 04:00 PM</h3>
                      <p>EV Shuttle Van #12</p>
                    </div>
                    <div className="driver-shift-card">
                      <span>Assigned Trip</span>
                      <h3>Samuel Jackson</h3>
                      <p>Pickup: Oakwood Community Center</p>
                      <button className="btn btn-primary btn-sm mt-2" style={{ padding: '6px 12px', fontSize: '0.8rem', marginTop: '10px' }} onClick={() => {
                        setActiveRole('Driver');
                        setActivePage('portal');
                        setPortalTab('dashboard');
                      }}>Accept Trip</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {previewRole === 'admin' && (
              <div className="preview-screenshot fade-in">
                <div className="screenshot-body">
                  <div className="admin-header-row">
                    <h4>Executive Administration</h4>
                    <div className="admin-health-dot"><span></span>Platform Health: 99.8%</div>
                  </div>
                  <div className="admin-metrics-grid">
                    <div className="admin-m-card">
                      <span>Total Carbon Offset</span>
                      <h2>48,920 Lbs</h2>
                      <span className="percent-up">+14.2% this month</span>
                    </div>
                    <div className="admin-m-card">
                      <span>Active Grants</span>
                      <h2>$142,500</h2>
                      <span className="percent-up">92% utilized</span>
                    </div>
                    <div className="admin-m-card">
                      <span>Safety Audit Score</span>
                      <h2>100%</h2>
                      <span>All drivers credentialed</span>
                    </div>
                  </div>
                  <div style={{ marginTop: '20px', textAlign: 'right' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => {
                      setActiveRole('Administrator');
                      setActivePage('portal');
                      setPortalTab('dashboard');
                    }}>Open Admin Executive Portal <ArrowUpRight size={14} /></button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 5: COMMUNITY IMPACT (COUNTERS) */}
      <section className="impact-section" id="impact">
        <div className="container">
          <div className="impact-stats-grid">
            <div className="impact-stat-item">
              <div className="impact-number">{tripsCounter.toLocaleString()}+</div>
              <div className="impact-label">Trips Safely Completed</div>
              <p>Connecting suburban and rural residents to medical, shopping, and social facilities.</p>
            </div>
            <div className="impact-stat-item">
              <div className="impact-number">{ridersCounter.toLocaleString()}+</div>
              <div className="impact-label">Registered Community Riders</div>
              <p>Empowered with accessible transit and passenger assistance options.</p>
            </div>
            <div className="impact-stat-item">
              <div className="impact-number">{driversCounter.toLocaleString()}+</div>
              <div className="impact-label">Credentialed Volunteer Drivers</div>
              <p>Trained and safety-verified community pillars giving back to local residents.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: DISPATCH CENTER SHOWCASE (MINI MAP PREVIEW) */}
      <section className="showcase-section">
        <div className="container">
          <div className="showcase-content-grid">
            <div className="showcase-info">
              <span className="section-tag">Command Center Showcase</span>
              <h2 className="section-title">The Star of the Platform.</h2>
              <p className="subheadline">
                A gorgeous command center designed to optimize routes, match riders, overlay traffic density heatmaps, and watch the community move in real-time.
              </p>
              <ul className="showcase-bullets">
                <li>
                  <span className="bullet-check">✓</span>
                  <span><strong>Turn-by-turn Telemetry:</strong> Vehicles travel snapping logically along streets.</span>
                </li>
                <li>
                  <span className="bullet-check">✓</span>
                  <span><strong>Smart Match Assist:</strong> Instantly matches requests with optimized proximity scoring.</span>
                </li>
                <li>
                  <span className="bullet-check">✓</span>
                  <span><strong>Activity Audit Feed:</strong> Operational logs streamed dynamically.</span>
                </li>
              </ul>
              <button className="btn btn-accent btn-lg mt-6" style={{ marginTop: '24px' }} onClick={() => {
                setActiveRole('Dispatcher');
                setActivePage('portal');
                setPortalTab('dashboard');
              }}>
                <span>Open Command Center</span>
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="showcase-mini-map-card">
              <div className="mini-map-header">
                <span className="mini-title">MiniMap Telemetry Preview</span>
                <span className="ping-green"></span>
              </div>
              <div className="mini-map-body">
                <svg viewBox="0 0 400 300" className="mini-map-svg">
                  {/* Streets */}
                  <line x1="50" y1="50" x2="350" y2="50" stroke="#CBD5E1" strokeWidth="2.5" />
                  <line x1="50" y1="150" x2="350" y2="150" stroke="#CBD5E1" strokeWidth="3" />
                  <line x1="50" y1="250" x2="350" y2="250" stroke="#CBD5E1" strokeWidth="2.5" />
                  
                  <line x1="100" y1="50" x2="100" y2="250" stroke="#CBD5E1" strokeWidth="2.5" />
                  <line x1="200" y1="50" x2="200" y2="250" stroke="#CBD5E1" strokeWidth="3" />
                  <line x1="300" y1="50" x2="300" y2="250" stroke="#CBD5E1" strokeWidth="2.5" />

                  {/* Dynamic Hub Pins */}
                  {hubs.map((hub) => (
                    <g key={hub.id} transform={`translate(${hub.coords.x / 2.5}, ${hub.coords.y / 2.8})`}>
                      <circle r="4" fill="#0EA5E9" />
                      <circle r="8" fill="none" stroke="#0EA5E9" strokeWidth="1" className="glow-circle" />
                    </g>
                  ))}

                  {/* Floating vehicle simulation dots */}
                  <circle cx="100" cy="150" r="5" fill="#14B8A6" className="floating-car-1" />
                  <circle cx="200" cy="90" r="5" fill="#0EA5E9" className="floating-car-2" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: TESTIMONIALS */}
      <section className="testimonials-section">
        <div className="container">
          <div className="section-header text-center">
            <span className="section-tag">Impact Stories</span>
            <h2 className="section-title">What Communities are Saying</h2>
          </div>

          <div className="testimonials-carousel">
            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="t-text">"Before CommuniLink, arranging my dialysis transport was a weekly headache. Now, the local seniors center schedules my accessible van in one click. The drivers are wonderful!"</p>
              <div className="t-author">
                <div className="ta-avatar rider-1"></div>
                <div>
                  <h4>Clara Henderson</h4>
                  <p>Rider Member since 2024</p>
                </div>
              </div>
            </div>

            <div className="testimonial-card">
              <div className="stars">★★★★★</div>
              <p className="t-text">"As a volunteer driver, having the navigation, passenger needs, and shift scheduling in one clear dashboard is incredible. I can focus entirely on helping the riders."</p>
              <div className="t-author">
                <div className="ta-avatar driver-1"></div>
                <div>
                  <h4>Arthur Pendelton</h4>
                  <p>Volunteer Driver, 1,400+ trips</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8: CALL TO ACTION */}
      <section className="cta-section">
        <div className="container cta-container">
          <div className="cta-glow"></div>
          <div className="cta-content text-center">
            <span className="cta-badge">Contract Win Demo</span>
            <h2 className="cta-title">Connect Your Community. <br />Schedule Smarter Mobility.</h2>
            <p className="cta-desc">
              Experience the fully unified community transport operations hub. Jump into any dashboard to test scheduling logistics, bulk organization booking, and safety courses.
            </p>
            <div className="cta-buttons">
              <button className="btn btn-accent btn-lg" onClick={handleStartExplore}>
                <span>Explore Platform Perspecitives</span>
                <ArrowRight size={18} />
              </button>
              <button className="btn btn-secondary btn-lg" style={{ background: '#FFFFFF', color: '#0F172A' }} onClick={handleBookShortcut}>
                <span>Instant Rider Booking Flow</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container flex-between footer-inner">
          <p>© 2026 CommuniLink Technology Suite. Agency Win Pitch Demo.</p>
          <div className="footer-links">
            <a href="#" onClick={(e) => { e.preventDefault(); handleStartExplore(); }}>Dispatch Gateway</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleStartExplore(); }}>Driver Course Portal</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleStartExplore(); }}>Admin Audit Logs</a>
          </div>
        </div>
      </footer>

      <style>{`
        .landing-wrapper {
          width: 100%;
          min-height: 100vh;
          background-color: var(--bg-canvas);
        }

        /* Nav */
        .landing-nav {
          position: sticky;
          top: 0;
          z-index: 1000;
          background-color: rgba(250, 251, 252, 0.85);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          padding: 16px 0;
        }

        .landing-nav-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 1.15rem;
          color: var(--text-primary);
          letter-spacing: 0.1em;
        }

        .logo-indicator {
          width: 10px;
          height: 10px;
          background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
          border-radius: var(--radius-full);
        }

        .nav-links {
          display: flex;
          gap: 32px;
        }

        .nav-links a {
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-secondary);
        }

        .nav-links a:hover {
          color: var(--text-primary);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-sm {
          padding: 8px 16px;
          font-size: 0.85rem;
          border-radius: var(--radius-sm);
        }

        /* Hero */
        .hero-section {
          padding: 120px 0 80px;
          min-height: 90vh;
          display: flex;
          align-items: center;
          position: relative;
        }

        .hero-container {
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 64px;
          align-items: center;
        }

        @media (max-width: 1024px) {
          .hero-container {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 48px;
          }
        }

        .hero-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 24px;
        }

        @media (max-width: 1024px) {
          .hero-content {
            align-items: center;
          }
        }

        .hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background-color: rgba(14, 165, 233, 0.06);
          color: var(--accent-primary);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          font-size: 0.8rem;
          font-weight: 600;
          letter-spacing: 0.02em;
        }

        .hero-title {
          font-family: var(--font-display);
          font-size: 3.6rem;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.03em;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.8rem;
          }
        }

        .hero-subtitle {
          font-size: 1.15rem;
          color: var(--text-muted);
          max-width: 600px;
          line-height: 1.6;
        }

        .hero-buttons {
          display: flex;
          gap: 16px;
          margin-top: 10px;
        }

        @media (max-width: 640px) {
          .hero-buttons {
            flex-direction: column;
            width: 100%;
          }
          .hero-buttons .btn {
            width: 100%;
          }
        }

        .btn-lg {
          padding: 14px 28px;
          font-size: 1rem;
          border-radius: var(--radius-md);
        }

        /* Hero Graphic card layers */
        .hero-graphic {
          position: relative;
          width: 100%;
          max-width: 500px;
          height: 380px;
          margin: 0 auto;
        }

        .hero-card-layer-back {
          position: absolute;
          top: 20px;
          left: 20px;
          right: -20px;
          bottom: -20px;
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          z-index: 1;
        }

        .hero-card-layer-main {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-premium);
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .hero-map-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .live-ping {
          width: 8px;
          height: 8px;
          background-color: var(--color-success);
          border-radius: var(--radius-full);
          display: inline-block;
          margin-left: auto;
          animation: nodePulse 1.5s infinite ease-in-out;
        }

        .hero-network-map {
          flex-grow: 1;
          background-color: var(--bg-contrast);
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .hero-anim-path {
          stroke-dasharray: 800;
          stroke-dashoffset: 800;
          animation: heroDraw 5s linear infinite;
        }

        @keyframes heroDraw {
          to {
            stroke-dashoffset: -800;
          }
        }

        .hero-graphic-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .h-stat-card {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          padding: 10px 14px;
          border-radius: var(--radius-sm);
          text-align: left;
        }

        .h-stat-card h4 {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .h-stat-card p {
          font-size: 0.72rem;
          color: var(--text-muted);
        }

        /* Problem Section */
        .problem-section {
          padding: 100px 0;
          background-color: var(--bg-contrast);
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .section-header {
          margin-bottom: 60px;
        }

        .section-tag {
          font-size: 0.78rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--accent-primary);
          display: inline-block;
          margin-bottom: 12px;
        }

        .section-title {
          font-family: var(--font-display);
          font-size: 2.4rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          margin-bottom: 16px;
        }

        .margin-auto {
          margin: 0 auto;
        }

        .text-center {
          text-align: center;
        }

        .problem-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 32px;
        }

        @media (max-width: 768px) {
          .problem-grid {
            grid-template-columns: 1fr;
          }
        }

        .problem-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          padding: 40px 32px;
          border-radius: var(--radius-lg);
          transition: var(--transition-normal);
          text-align: left;
        }

        .problem-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
        }

        .p-num {
          font-family: var(--font-display);
          font-size: 3rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1;
          margin-bottom: 16px;
        }

        .problem-card h3 {
          font-size: 1.15rem;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .problem-card p {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        /* How it works */
        .how-section {
          padding: 100px 0;
        }

        .how-interactive-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 60px;
          align-items: center;
        }

        @media (max-width: 900px) {
          .how-interactive-grid {
            grid-template-columns: 1fr;
          }
        }

        .how-steps-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .how-step-item {
          display: flex;
          gap: 20px;
          padding: 20px;
          border: 1px solid transparent;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: var(--transition-normal);
          text-align: left;
        }

        .how-step-item:hover, .how-step-item.active {
          background-color: var(--bg-card);
          border-color: var(--border-color);
        }

        .how-step-item.active {
          box-shadow: var(--shadow-md);
          border-left: 4px solid var(--accent-primary);
        }

        .step-num {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          background-color: var(--bg-contrast);
          color: var(--text-primary);
          font-weight: 700;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .how-step-item.active .step-num {
          background-color: rgba(14, 165, 233, 0.08);
          color: var(--accent-primary);
        }

        .step-text h4 {
          font-size: 1.05rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .step-text p {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .how-visual-canvas {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 32px;
          height: 340px;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-sm);
        }

        .canvas-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
          margin-bottom: 24px;
        }

        .visual-indicator-ping {
          width: 8px;
          height: 8px;
          background-color: var(--accent-primary);
          border-radius: var(--radius-full);
        }

        .flow-visual-card {
          width: 100%;
          text-align: center;
        }

        .v-card-icon {
          width: 64px;
          height: 64px;
          border-radius: 14px;
          background-color: var(--bg-contrast);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }

        .flow-visual-card h3 {
          font-size: 1.35rem;
          margin-bottom: 10px;
        }

        .v-detail {
          font-size: 0.92rem;
          color: var(--text-secondary);
          max-width: 320px;
          margin: 0 auto 20px;
        }

        .v-mock-tag {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 12px;
          border-radius: var(--radius-full);
          background-color: rgba(14, 165, 233, 0.08);
          color: var(--accent-primary);
        }

        .v-mock-tag.success {
          background-color: rgba(34, 197, 94, 0.08);
          color: var(--color-success);
        }

        .v-mock-tag.warning {
          background-color: rgba(245, 158, 11, 0.08);
          color: var(--color-warning);
        }

        .fade-in {
          animation: fadeIn 0.4s ease-in-out forwards;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* Preview Section */
        .preview-section {
          padding: 100px 0;
          background-color: var(--bg-contrast);
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .preview-tabs {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-bottom: 40px;
          flex-wrap: wrap;
        }

        .preview-tab-btn {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          padding: 12px 20px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          color: var(--text-secondary);
          transition: var(--transition-fast);
        }

        .preview-tab-btn:hover, .preview-tab-btn.active {
          color: var(--text-primary);
          border-color: #CBD5E1;
        }

        .preview-tab-btn.active {
          background-color: var(--text-primary);
          color: var(--bg-card);
          border-color: var(--text-primary);
        }

        .preview-display-card {
          width: 100%;
          max-width: 1000px;
          margin: 0 auto;
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-premium);
          overflow: hidden;
          min-height: 400px;
          display: flex;
        }

        .preview-screenshot {
          width: 100%;
          display: flex;
        }

        @media (max-width: 768px) {
          .preview-screenshot {
            flex-direction: column;
          }
        }

        .screenshot-sidebar {
          width: 200px;
          border-right: 1px solid var(--border-color);
          background-color: var(--bg-contrast);
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
        }

        @media (max-width: 768px) {
          .screenshot-sidebar {
            width: 100%;
            border-right: none;
            border-bottom: 1px solid var(--border-color);
          }
        }

        .s-logo {
          font-weight: 800;
          font-size: 1rem;
          color: var(--accent-primary);
          margin-bottom: 10px;
        }

        .s-nav-item {
          padding: 8px 12px;
          border-radius: var(--radius-sm);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .s-nav-item.active {
          background-color: var(--bg-card);
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }

        .screenshot-body {
          flex-grow: 1;
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          text-align: left;
        }

        .screenshot-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .s-badge {
          font-size: 0.7rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }

        .s-badge.green {
          background-color: rgba(34, 197, 94, 0.08);
          color: var(--color-success);
        }

        .screenshot-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 20px;
        }

        @media (max-width: 768px) {
          .screenshot-grid {
            grid-template-columns: 1fr;
          }
        }

        .s-mock-map {
          height: 180px;
          background-color: #EDF2F7;
          border-radius: var(--radius-md);
          font-size: 0.75rem;
          color: var(--text-muted);
          border: 1px solid var(--border-color);
        }

        .s-side-panel {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .s-stat-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.8rem;
          padding-bottom: 8px;
          border-bottom: 1px solid var(--border-color);
        }

        .s-activity-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .s-activity-item {
          font-size: 0.7rem;
          background-color: var(--bg-contrast);
          padding: 6px 10px;
          border-radius: 4px;
          color: var(--text-secondary);
        }

        .screenshot-footer {
          border-top: 1px solid var(--border-color);
          padding-top: 16px;
          margin-top: auto;
          text-align: right;
        }

        /* Rider Preview Details */
        .rider-screenshot-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .rider-profile-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rider-s-avatar {
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          background-color: var(--border-color);
        }

        .rider-rewards-tag {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-secondary);
          background-color: rgba(20, 184, 166, 0.08);
          padding: 4px 10px;
          border-radius: var(--radius-full);
        }

        .rider-booking-widget {
          max-width: 400px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin: 10px 0;
        }

        .mock-input-row {
          display: flex;
          justify-content: space-between;
          background-color: var(--bg-contrast);
          padding: 10px;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          border: 1px solid var(--border-color);
        }

        .mock-label {
          font-weight: 600;
          color: var(--text-primary);
        }

        .mock-val {
          color: var(--text-secondary);
        }

        .mock-checkbox-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.8rem;
        }

        .mock-checkbox-box {
          width: 16px;
          height: 16px;
          border: 1px solid var(--accent-primary);
          background-color: var(--accent-primary);
          color: white;
          font-size: 0.65rem;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 3px;
        }

        /* Driver Preview Details */
        .driver-screenshot-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .driver-status-dot {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--color-success);
        }

        .driver-status-dot::before {
          content: '';
          width: 6px;
          height: 6px;
          background-color: var(--color-success);
          border-radius: 50%;
        }

        .driver-shifts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        @media (max-width: 640px) {
          .driver-shifts-grid {
            grid-template-columns: 1fr;
          }
        }

        .driver-shift-card {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 20px;
        }

        .driver-shift-card span {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
          font-weight: 700;
        }

        .driver-shift-card h3 {
          font-size: 1.1rem;
          margin: 6px 0;
        }

        .driver-shift-card p {
          font-size: 0.8rem;
          color: var(--text-secondary);
        }

        /* Admin Preview Details */
        .admin-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .admin-health-dot {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .admin-health-dot span {
          width: 8px;
          height: 8px;
          background-color: var(--color-success);
          border-radius: 50%;
          display: inline-block;
        }

        .admin-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        @media (max-width: 640px) {
          .admin-metrics-grid {
            grid-template-columns: 1fr;
          }
        }

        .admin-m-card {
          background-color: var(--bg-contrast);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
        }

        .admin-m-card span {
          font-size: 0.7rem;
          color: var(--text-muted);
        }

        .admin-m-card h2 {
          font-size: 1.35rem;
          margin: 4px 0;
        }

        .percent-up {
          color: var(--color-success);
          font-weight: 600;
          font-size: 0.72rem !important;
        }

        /* Impact Section */
        .impact-section {
          padding: 80px 0;
          border-bottom: 1px solid var(--border-color);
        }

        .impact-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 40px;
          text-align: center;
        }

        @media (max-width: 768px) {
          .impact-stats-grid {
            grid-template-columns: 1fr;
            gap: 48px;
          }
        }

        .impact-stat-item {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .impact-number {
          font-family: var(--font-display);
          font-size: 3.5rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1;
          letter-spacing: -0.02em;
        }

        .impact-label {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .impact-stat-item p {
          font-size: 0.88rem;
          color: var(--text-muted);
          max-width: 320px;
          margin: 0 auto;
        }

        /* Showcase Section */
        .showcase-section {
          padding: 100px 0;
          background-color: var(--bg-canvas);
        }

        .showcase-content-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 64px;
          align-items: center;
        }

        @media (max-width: 900px) {
          .showcase-content-grid {
            grid-template-columns: 1fr;
            gap: 48px;
          }
        }

        .showcase-info {
          text-align: left;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .showcase-bullets {
          display: flex;
          flex-direction: column;
          gap: 12px;
          list-style: none;
        }

        .showcase-bullets li {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          font-size: 0.95rem;
        }

        .bullet-check {
          color: var(--color-success);
          font-weight: 700;
        }

        .showcase-mini-map-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-premium);
        }

        .mini-map-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 14px;
          margin-bottom: 16px;
        }

        .mini-title {
          font-size: 0.82rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .ping-green {
          width: 8px;
          height: 8px;
          background-color: var(--color-success);
          border-radius: 50%;
          animation: nodePulse 1.5s infinite ease-in-out;
        }

        .mini-map-body {
          background-color: #EDF2F7;
          border-radius: var(--radius-md);
          overflow: hidden;
          height: 250px;
        }

        .mini-map-svg {
          width: 100%;
          height: 100%;
        }

        .floating-car-1 {
          animation: floatCar1 6s linear infinite;
        }

        .floating-car-2 {
          animation: floatCar2 8s linear infinite;
        }

        @keyframes floatCar1 {
          0% { cx: 100; cy: 150; }
          40% { cx: 200; cy: 150; }
          70% { cx: 200; cy: 250; }
          100% { cx: 100; cy: 150; }
        }

        @keyframes floatCar2 {
          0% { cx: 200; cy: 90; }
          30% { cx: 200; cy: 50; }
          60% { cx: 300; cy: 50; }
          80% { cx: 300; cy: 150; }
          100% { cx: 200; cy: 90; }
        }

        /* Testimonials */
        .testimonials-section {
          padding: 100px 0;
          background-color: var(--bg-contrast);
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .testimonials-carousel {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 32px;
          margin-top: 30px;
        }

        @media (max-width: 768px) {
          .testimonials-carousel {
            grid-template-columns: 1fr;
          }
        }

        .testimonial-card {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          padding: 40px;
          border-radius: var(--radius-lg);
          text-align: left;
          box-shadow: var(--shadow-sm);
        }

        .stars {
          color: var(--color-warning);
          margin-bottom: 16px;
          font-size: 1.1rem;
        }

        .t-text {
          font-size: 1rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 24px;
        }

        .t-author {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .ta-avatar {
          width: 44px;
          height: 44px;
          border-radius: var(--radius-full);
          background-color: var(--border-color);
          background-size: cover;
          background-position: center;
        }

        .ta-avatar.rider-1 {
          background-image: url('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120&h=120');
        }

        .ta-avatar.driver-1 {
          background-image: url('https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=120&h=120');
        }

        .t-author h4 {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .t-author p {
          font-size: 0.78rem;
          color: var(--text-muted);
        }

        /* CTA Section */
        .cta-section {
          padding: 120px 0;
          background-color: var(--bg-canvas);
        }

        .cta-container {
          position: relative;
          background-color: var(--text-primary);
          border-radius: var(--radius-xl);
          padding: 80px 40px;
          overflow: hidden;
          z-index: 1;
        }

        .cta-glow {
          position: absolute;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(14, 165, 233, 0.15) 0%, transparent 75%);
          filter: blur(60px);
          top: -200px;
          right: -200px;
          z-index: -1;
        }

        .cta-content {
          max-width: 640px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
        }

        .cta-badge {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--accent-primary);
          background-color: rgba(14, 165, 233, 0.1);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
        }

        .cta-title {
          font-family: var(--font-display);
          font-size: 2.6rem;
          font-weight: 800;
          color: #FFFFFF;
          line-height: 1.2;
          letter-spacing: -0.02em;
        }

        .cta-desc {
          font-size: 1.05rem;
          color: #94A3B8;
          line-height: 1.6;
        }

        .cta-buttons {
          display: flex;
          gap: 16px;
          margin-top: 10px;
        }

        @media (max-width: 640px) {
          .cta-buttons {
            flex-direction: column;
            width: 100%;
          }
          .cta-buttons .btn {
            width: 100%;
          }
        }

        /* Footer */
        .landing-footer {
          padding: 40px 0;
          border-top: 1px solid var(--border-color);
          background-color: var(--bg-card);
        }

        .footer-inner {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        @media (max-width: 640px) {
          .footer-inner {
            flex-direction: column;
            gap: 16px;
            text-align: center;
          }
        }

        .footer-links {
          display: flex;
          gap: 24px;
        }

        .footer-links a:hover {
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
};
