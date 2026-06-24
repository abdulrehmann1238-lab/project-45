import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { 
  User, 
  ShieldCheck, 
  MapPin, 
  Building2, 
  Shield, 
  GraduationCap, 
  Mail, 
  Lock, 
  ArrowLeft, 
  ArrowRight,
  Phone,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

type AuthStep = 'role_selection' | 'login' | 'register' | 'forgot' | 'otp';

export const AuthSystem: React.FC = () => {
  const { setActiveRole, setActivePage, setPortalTab } = useSimulation();
  const [step, setStep] = useState<AuthStep>('role_selection');
  const [selectedRole, setSelectedRoleLocal] = useState<
    'Rider' | 'Driver' | 'Dispatcher' | 'Partner Organization' | 'Administrator' | 'Training Staff' | null
  >(null);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const roles = [
    {
      name: 'Rider' as const,
      description: 'Book rides, track routes in real-time, and manage accessibility requirements.',
      icon: User,
      color: '#0EA5E9',
      bgColor: 'rgba(14, 165, 233, 0.05)',
      borderColor: 'rgba(14, 165, 233, 0.15)'
    },
    {
      name: 'Driver' as const,
      description: 'View assigned trips, manage shifts, update schedule, and track earnings.',
      icon: ShieldCheck,
      color: '#14B8A6',
      bgColor: 'rgba(20, 184, 166, 0.05)',
      borderColor: 'rgba(20, 184, 166, 0.15)'
    },
    {
      name: 'Dispatcher' as const,
      description: 'Command center view. Monitor vehicles, auto-match trips, and optimize routes.',
      icon: MapPin,
      color: '#F59E0B',
      bgColor: 'rgba(245, 158, 11, 0.05)',
      borderColor: 'rgba(245, 158, 11, 0.15)'
    },
    {
      name: 'Partner Organization' as const,
      description: 'Manage bulk bookings for health clinics, councils, or senior centers.',
      icon: Building2,
      color: '#8B5CF6',
      bgColor: 'rgba(139, 92, 246, 0.05)',
      borderColor: 'rgba(139, 92, 246, 0.15)'
    },
    {
      name: 'Administrator' as const,
      description: 'Audit platform performance, approve driver requests, and manage settings.',
      icon: Shield,
      color: '#64748B',
      bgColor: 'rgba(100, 116, 139, 0.05)',
      borderColor: 'rgba(100, 116, 139, 0.15)'
    },
    {
      name: 'Training Staff' as const,
      description: 'Manage certifications, courses, safety assessments, and progress reviews.',
      icon: GraduationCap,
      color: '#EC4899',
      bgColor: 'rgba(236, 72, 153, 0.05)',
      borderColor: 'rgba(236, 72, 153, 0.15)'
    }
  ];

  const handleRoleSelect = (roleName: typeof selectedRole) => {
    setSelectedRoleLocal(roleName);
    setStep('login');
    setError('');
    
    // Auto-prefill credentials to assist presentation speed
    if (roleName === 'Rider') {
      setEmail('clara.henderson@gmail.com');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    } else if (roleName === 'Driver') {
      setEmail('arthur.pendelton@communilink.org');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    } else if (roleName === 'Dispatcher') {
      setEmail('operations.dispatcher@communilink.org');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    } else if (roleName === 'Partner Organization') {
      setEmail('coordinator@goldenoaks.org');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    } else if (roleName === 'Administrator') {
      setEmail('executive.admin@communilink.org');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    } else if (roleName === 'Training Staff') {
      setEmail('academy.instructor@communilink.org');
      setPassword('••••••••••••');
      setOtp(['1', '2', '3', '4', '5', '6']);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }
    
    // Simulate multi-factor OTP for Driver and Dispatcher/Admin roles for high-end look
    if (selectedRole === 'Dispatcher' || selectedRole === 'Administrator' || selectedRole === 'Driver') {
      setStep('otp');
      setError('');
    } else {
      // Proceed directly for Rider, Partner, Training
      setSuccess('Access granted. Authenticating...');
      setTimeout(() => {
        setActiveRole(selectedRole);
        setActivePage('portal');
        setPortalTab('dashboard');
      }, 1000);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !phone) {
      setError('Please provide all details.');
      return;
    }
    setSuccess('Registration successful! Sending OTP code...');
    setTimeout(() => {
      setStep('otp');
      setSuccess('');
    }, 1200);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (isNaN(Number(val))) return;
    const newOtp = [...otp];
    newOtp[index] = val.slice(-1);
    setOtp(newOtp);

    // Auto-focus next input
    if (val && index < 5) {
      const nextEl = document.getElementById(`otp-${index + 1}`);
      nextEl?.focus();
    }

    // If fully filled, automatically verify
    if (newOtp.every(char => char !== '') && index === 5) {
      handleOtpVerify(newOtp.join(''));
    }
  };

  const handleOtpVerify = (code: string) => {
    if (code === '123456' || code.length === 6) {
      setSuccess('Verification successful! Syncing session keys...');
      setError('');
      setTimeout(() => {
        setActiveRole(selectedRole);
        setActivePage('portal');
        setPortalTab('dashboard');
      }, 1200);
    } else {
      setError('Invalid OTP code. Please enter 6 digits.');
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setSuccess('Password reset link dispatched. Please check your inbox.');
    setError('');
    setTimeout(() => {
      setStep('login');
      setSuccess('');
    }, 3000);
  };

  return (
    <div className="auth-wrapper">
      {/* Background artwork */}
      <div className="auth-visual-bg">
        <div className="auth-circle auth-circle-1"></div>
        <div className="auth-circle auth-circle-2"></div>
      </div>

      <div className="auth-card-container">
        {step !== 'role_selection' && (
          <button className="auth-back-btn" onClick={() => {
            if (step === 'otp') setStep(selectedRole === 'Rider' ? 'register' : 'login');
            else setStep('role_selection');
            setError('');
            setSuccess('');
          }}>
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        )}

        {/* Step 1: Role Selection */}
        {step === 'role_selection' && (
          <div className="role-selection-view">
            <div className="auth-header">
              <span className="auth-badge-top">Secure Gateway</span>
              <h1 className="auth-title">Select Portal Perspective</h1>
              <p className="auth-subtitle">Choose a role to experience the connected community mobility ecosystem.</p>
            </div>

            <div className="roles-grid">
              {roles.map((r) => {
                const IconComponent = r.icon;
                return (
                  <div 
                    key={r.name} 
                    className="role-card"
                    style={{ 
                      '--role-color': r.color, 
                      '--role-bg': r.bgColor,
                      '--role-border': r.borderColor
                    } as React.CSSProperties}
                    onClick={() => handleRoleSelect(r.name)}
                  >
                    <div className="role-icon-box">
                      <IconComponent size={24} color={r.color} />
                    </div>
                    <div className="role-info">
                      <h3>{r.name}</h3>
                      <p>{r.description}</p>
                    </div>
                    <div className="role-arrow">
                      <ArrowRight size={16} />
                    </div>
                  </div>
                );
              })}
            </div>
            
            <div className="auth-footer-note">
              <p>Demo Admin access is fully simulated. No real credentials required.</p>
            </div>
          </div>
        )}

        {/* Step 2: Login Form */}
        {step === 'login' && selectedRole && (
          <div className="auth-form-view">
            <div className="auth-header">
              <span className="role-indicator-badge" style={{ backgroundColor: roles.find(r => r.name === selectedRole)?.bgColor, color: roles.find(r => r.name === selectedRole)?.color }}>
                {selectedRole} Access
              </span>
              <h1 className="auth-title">Welcome Back</h1>
              <p className="auth-subtitle">Sign in to monitor transport requests and active fleet logs.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="auth-form">
              {error && (
                <div className="auth-alert alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="auth-alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">EMAIL ADDRESS</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="name@communitylink.org" 
                    className="form-input icon-padded" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="flex-between">
                  <label className="form-label">SECURITY PASSWORD</label>
                  <button type="button" className="btn-link text-xs" onClick={() => setStep('forgot')}>Forgot Password?</button>
                </div>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input 
                    type="password" 
                    placeholder="••••••••••••" 
                    className="form-input icon-padded"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-accent btn-full">
                <span>Continue Secure Authorization</span>
                <ArrowRight size={16} />
              </button>

              {selectedRole === 'Rider' && (
                <p className="form-toggle-text">
                  New to the platform? <button type="button" className="btn-link" onClick={() => setStep('register')}>Create account</button>
                </p>
              )}
            </form>
          </div>
        )}

        {/* Step 3: Registration Form (Riders only) */}
        {step === 'register' && (
          <div className="auth-form-view">
            <div className="auth-header">
              <span className="role-indicator-badge">Rider Membership</span>
              <h1 className="auth-title">Create Account</h1>
              <p className="auth-subtitle">Register to book accessible local transport programs.</p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="auth-form">
              {error && (
                <div className="auth-alert alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="auth-alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">FULL NAME</label>
                <input 
                  type="text" 
                  placeholder="Clara Henderson" 
                  className="form-input" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">EMAIL ADDRESS</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="clara@gmail.com" 
                    className="form-input icon-padded" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">MOBILE PHONE (FOR RIDE NOTIFICATIONS)</label>
                <div className="input-with-icon">
                  <Phone size={18} className="input-icon" />
                  <input 
                    type="tel" 
                    placeholder="+1 (555) 000-0000" 
                    className="form-input icon-padded" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">CHOOSE PASSWORD</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input 
                    type="password" 
                    placeholder="••••••••••••" 
                    className="form-input icon-padded" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-accent btn-full">
                <span>Register & Request Verification Code</span>
                <ArrowRight size={16} />
              </button>

              <p className="form-toggle-text">
                Already registered? <button type="button" className="btn-link" onClick={() => setStep('login')}>Sign in</button>
              </p>
            </form>
          </div>
        )}

        {/* Step 4: Forgot Password Recovery */}
        {step === 'forgot' && (
          <div className="auth-form-view">
            <div className="auth-header">
              <h1 className="auth-title">Recover Credentials</h1>
              <p className="auth-subtitle">Provide your registration email address to retrieve verification access.</p>
            </div>

            <form onSubmit={handleForgotPassword} className="auth-form">
              {error && (
                <div className="auth-alert alert-error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="auth-alert alert-success">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">EMAIL ADDRESS</label>
                <div className="input-with-icon">
                  <Mail size={18} className="input-icon" />
                  <input 
                    type="email" 
                    placeholder="your-email@address.com" 
                    className="form-input icon-padded"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-full">
                <span>Send Verification Link</span>
              </button>
            </form>
          </div>
        )}

        {/* Step 5: OTP Code Entry */}
        {step === 'otp' && (
          <div className="auth-form-view">
            <div className="auth-header">
              <span className="role-indicator-badge alert-success">2FA Mandatory</span>
              <h1 className="auth-title">Enter Passcode</h1>
              <p className="auth-subtitle">We sent a 6-digit verification code. Enter any numbers (or 123456) to authenticate.</p>
            </div>

            <div className="otp-digit-wrapper">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="text"
                  maxLength={1}
                  className="otp-digit-input"
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !digit && idx > 0) {
                      const prevEl = document.getElementById(`otp-${idx - 1}`);
                      prevEl?.focus();
                    }
                  }}
                />
              ))}
            </div>

            <button 
              type="button" 
              className="btn btn-accent btn-full"
              style={{ marginTop: '24px' }}
              onClick={() => handleOtpVerify(otp.join(''))}
            >
              Verify Secure Code & Launch Portal
            </button>

            {error && (
              <div className="auth-alert alert-error mt-4" style={{ marginTop: '20px' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="auth-alert alert-success mt-4" style={{ marginTop: '20px' }}>
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            <div style={{ marginTop: '30px', textAlign: 'center' }}>
              <button 
                type="button" 
                className="btn-link"
                onClick={() => {
                  setOtp(['', '', '', '', '', '']);
                  setSuccess('A new 6-digit OTP code has been dispatched.');
                }}
              >
                Resend authentication code
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .auth-wrapper {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          background-color: var(--bg-canvas);
          overflow: hidden;
          padding: 40px 20px;
        }

        .auth-visual-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1;
        }

        .auth-circle {
          position: absolute;
          border-radius: var(--radius-full);
          filter: blur(80px);
          opacity: 0.45;
        }

        .auth-circle-1 {
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(14, 165, 233, 0.25) 0%, transparent 70%);
          top: -100px;
          right: -100px;
        }

        .auth-circle-2 {
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(20, 184, 166, 0.2) 0%, transparent 70%);
          bottom: -150px;
          left: -150px;
        }

        .auth-card-container {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 680px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-xl);
          padding: 48px;
          box-shadow: var(--shadow-premium);
        }

        @media (max-width: 768px) {
          .auth-card-container {
            padding: 32px 20px;
            border-radius: var(--radius-lg);
          }
        }

        .auth-back-btn {
          position: absolute;
          top: 32px;
          left: 32px;
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-weight: 500;
          cursor: pointer;
          font-size: 0.9rem;
          transition: var(--transition-fast);
        }

        .auth-back-btn:hover {
          color: var(--text-primary);
        }

        .auth-header {
          text-align: center;
          margin-bottom: 36px;
        }

        .auth-badge-top {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.15em;
          color: var(--accent-primary);
          background-color: rgba(14, 165, 233, 0.08);
          padding: 6px 14px;
          border-radius: var(--radius-full);
          margin-bottom: 16px;
        }

        .role-indicator-badge {
          display: inline-block;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 6px 14px;
          border-radius: var(--radius-full);
          margin-bottom: 16px;
        }

        .auth-title {
          font-family: var(--font-display);
          font-size: 2.2rem;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.02em;
          margin-bottom: 10px;
        }

        .auth-subtitle {
          font-size: 1rem;
          color: var(--text-muted);
          max-width: 480px;
          margin: 0 auto;
        }

        /* Roles Selection grid */
        .roles-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 24px;
        }

        @media (max-width: 640px) {
          .roles-grid {
            grid-template-columns: 1fr;
          }
        }

        .role-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          cursor: pointer;
          text-align: left;
          transition: var(--transition-normal);
          background-color: var(--bg-card);
        }

        .role-card:hover {
          transform: translateY(-2px);
          border-color: var(--role-color);
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.04);
        }

        .role-icon-box {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background-color: var(--role-bg);
          border: 1px solid var(--role-border);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .role-info h3 {
          font-family: var(--font-display);
          font-size: 1.05rem;
          font-weight: 600;
          margin-bottom: 4px;
          color: var(--text-primary);
        }

        .role-info p {
          font-size: 0.8rem;
          color: var(--text-muted);
          line-height: 1.4;
        }

        .role-arrow {
          align-self: flex-end;
          color: var(--text-muted);
          transition: var(--transition-fast);
          opacity: 0;
          transform: translateX(-5px);
        }

        .role-card:hover .role-arrow {
          opacity: 1;
          transform: translateX(0);
          color: var(--role-color);
        }

        .auth-footer-note {
          text-align: center;
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 16px;
        }

        /* Forms */
        .auth-form {
          max-width: 440px;
          margin: 0 auto;
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .form-input.icon-padded {
          padding-left: 48px;
        }

        .btn-full {
          width: 100%;
          padding: 14px;
          margin-top: 12px;
        }

        .form-toggle-text {
          text-align: center;
          font-size: 0.88rem;
          margin-top: 24px;
          color: var(--text-muted);
        }

        .auth-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          margin-bottom: 24px;
          text-align: left;
        }

        .alert-error {
          background-color: rgba(239, 68, 68, 0.06);
          border: 1px solid rgba(239, 68, 68, 0.15);
          color: var(--color-danger);
        }

        .alert-success {
          background-color: rgba(34, 197, 94, 0.06);
          border: 1px solid rgba(34, 197, 94, 0.15);
          color: var(--color-success);
        }

        /* OTP keypad styles */
        .otp-digit-wrapper {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin: 32px 0 16px;
        }

        .otp-digit-input {
          width: 56px;
          height: 64px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          background-color: var(--bg-contrast);
          text-align: center;
          font-size: 1.75rem;
          font-weight: 700;
          color: var(--text-primary);
          outline: none;
          transition: var(--transition-normal);
        }

        .otp-digit-input:focus {
          border-color: var(--accent-primary);
          background-color: var(--bg-card);
          box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.12);
        }
      `}</style>
    </div>
  );
};
