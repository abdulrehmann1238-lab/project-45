import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [step, setStep] = useState(1); // 1: Drawing, 2: Tagline & Logo, 3: Completed

  useEffect(() => {
    // Progress counter animation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        // Slightly random increments for natural feel
        const inc = Math.floor(Math.random() * 8) + 4;
        return Math.min(100, prev + inc);
      });
    }, 120);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 35 && progress < 75) {
      setStep(2);
    } else if (progress >= 100) {
      setStep(3);
      const timer = setTimeout(() => {
        onComplete();
      }, 1000); // Cinematic delay before transition
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  return (
    <div className={`loading-container ${step === 3 ? 'fade-out' : ''}`}>
      <div className="loading-content">
        {/* SVG Route Network Animation */}
        <div className="loading-map-wrapper">
          <svg viewBox="0 0 400 200" className="loading-network-svg">
            <defs>
              <linearGradient id="gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#14B8A6" />
              </linearGradient>
              <filter id="shadow-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#0EA5E9" floodOpacity="0.15" />
              </filter>
            </defs>

            {/* Grid background representation */}
            <g opacity="0.15">
              <line x1="50" y1="0" x2="50" y2="200" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="150" y1="0" x2="150" y2="200" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="250" y1="0" x2="250" y2="200" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="350" y1="0" x2="350" y2="200" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="0" y1="50" x2="400" y2="50" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="0" y1="100" x2="400" y2="100" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
              <line x1="0" y1="150" x2="400" y2="150" stroke="#CBD5E1" strokeWidth="0.5" strokeDasharray="3,3" />
            </g>

            {/* Animated Connection Paths */}
            <path
              d="M 50,50 L 150,50 Q 200,100 250,50 L 350,50"
              fill="none"
              stroke="url(#gradient-primary)"
              strokeWidth="3"
              strokeLinecap="round"
              className="anim-path path-1"
            />
            <path
              d="M 150,50 L 150,150 L 250,150 L 250,50"
              fill="none"
              stroke="url(#gradient-primary)"
              strokeWidth="2"
              strokeLinecap="round"
              className="anim-path path-2"
              opacity="0.8"
            />
            <path
              d="M 50,150 Q 150,100 250,150 L 350,150"
              fill="none"
              stroke="#E7ECF2"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="anim-path path-3"
            />

            {/* Moving Vehicle Dots */}
            {step < 3 && (
              <>
                <circle r="4.5" fill="#0EA5E9" className="vehicle-dot dot-1">
                  <animateMotion
                    path="M 50,50 L 150,50 Q 200,100 250,50 L 350,50"
                    dur="5s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="3.5" fill="#14B8A6" className="vehicle-dot dot-2">
                  <animateMotion
                    path="M 150,50 L 150,150 L 250,150 L 250,50"
                    dur="6s"
                    repeatCount="indefinite"
                  />
                </circle>
                <circle r="4.0" fill="#64748B" className="vehicle-dot dot-3">
                  <animateMotion
                    path="M 50,150 Q 150,100 250,150 L 350,150"
                    dur="4.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              </>
            )}

            {/* Hub Nodes */}
            <g className="nodes-group">
              <circle cx="50" cy="50" r="5" className="node-pulse n-1" fill="#0EA5E9" />
              <circle cx="150" cy="50" r="5" className="node-pulse n-2" fill="#0EA5E9" />
              <circle cx="250" cy="50" r="5" className="node-pulse n-3" fill="#0EA5E9" />
              <circle cx="350" cy="50" r="5" className="node-pulse n-4" fill="#0EA5E9" />
              <circle cx="150" cy="150" r="5" className="node-pulse n-5" fill="#14B8A6" />
              <circle cx="250" cy="150" r="5" className="node-pulse n-6" fill="#14B8A6" />
              <circle cx="50" cy="150" r="5" className="node-pulse n-7" fill="#64748B" />
              <circle cx="350" cy="150" r="5" className="node-pulse n-8" fill="#64748B" />
            </g>
          </svg>

          {/* Logo overlay that forms in the center as loading finishes */}
          <div className={`logo-resolve-wrapper ${step >= 2 ? 'visible' : ''}`}>
            <div className="resolved-logo-glow"></div>
            <svg viewBox="0 0 64 64" width="64" height="64" className="resolved-logo-svg">
              <rect x="8" y="8" width="48" height="48" rx="14" fill="url(#gradient-primary)" filter="url(#shadow-glow)" />
              <path d="M18,32 Q32,16 46,32 T18,48" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="18" cy="32" r="4" fill="#FFFFFF" />
              <circle cx="46" cy="32" r="4" fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        <div className={`tagline-wrapper ${step >= 2 ? 'visible' : ''}`}>
          <h2 className="loading-logo-text">COMMUNILINK</h2>
          <p className="loading-tagline">Connecting Communities Through Smarter Mobility</p>
        </div>

        {/* Progress indicator */}
        <div className="progress-container">
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="progress-text-wrapper">
            <span className="progress-status">Optimizing networks...</span>
            <span className="progress-percentage">{progress}%</span>
          </div>
        </div>
      </div>

      <style>{`
        .loading-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: #FAFBFC;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          transition: transform 0.8s cubic-bezier(0.85, 0, 0.15, 1), opacity 0.8s ease;
        }

        .loading-container.fade-out {
          transform: translateY(-100%);
          opacity: 0;
        }

        .loading-content {
          width: 100%;
          max-width: 480px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 40px;
          padding: 24px;
        }

        .loading-map-wrapper {
          position: relative;
          width: 100%;
          height: 220px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .loading-network-svg {
          width: 100%;
          height: 100%;
          transition: opacity 0.6s ease;
        }

        .logo-resolve-wrapper {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) scale(0.6);
          opacity: 0;
          transition: transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.6s ease;
          pointer-events: none;
        }

        .logo-resolve-wrapper.visible {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }

        .resolved-logo-glow {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle, rgba(14, 165, 233, 0.2) 0%, transparent 70%);
          filter: blur(12px);
          z-index: -1;
        }

        /* SVG drawing animation */
        .anim-path {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: drawPath 4s cubic-bezier(0.25, 1, 0.5, 1) forwards;
        }

        .path-2 {
          animation-delay: 0.8s;
        }

        .path-3 {
          animation-delay: 0.3s;
        }

        @keyframes drawPath {
          to {
            stroke-dashoffset: 0;
          }
        }

        .node-pulse {
          transform-origin: center;
          animation: nodePulse 1.5s infinite ease-in-out;
        }

        .n-2, .n-4, .n-6, .n-8 {
          animation-delay: 0.4s;
        }

        .n-3, .n-7 {
          animation-delay: 0.8s;
        }

        @keyframes nodePulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.7;
          }
          50% {
            transform: scale(1.4);
            opacity: 1;
            filter: drop-shadow(0 0 3px rgba(14, 165, 233, 0.5));
          }
        }

        .tagline-wrapper {
          text-align: center;
          opacity: 0;
          transform: translateY(15px);
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.8s ease;
        }

        .tagline-wrapper.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .loading-logo-text {
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.5rem;
          letter-spacing: 0.15em;
          color: #0F172A;
          margin-bottom: 6px;
        }

        .loading-tagline {
          font-family: 'Inter', sans-serif;
          font-size: 0.88rem;
          color: #475569;
          font-weight: 500;
          letter-spacing: 0.02em;
        }

        /* Progress indicator styles */
        .progress-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .progress-bar-track {
          width: 100%;
          height: 4px;
          background-color: #E7ECF2;
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #0EA5E9, #14B8A6);
          border-radius: 2px;
          transition: width 0.15s ease-out;
        }

        .progress-text-wrapper {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: #64748B;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};
