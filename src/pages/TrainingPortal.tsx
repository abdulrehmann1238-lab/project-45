import React, { useState } from 'react';
import { useSimulation } from '../context/SimulationContext';
import { 
  GraduationCap, 
  BookOpen, 
  Award, 
  HelpCircle, 
  ArrowRight, 
  Trophy
} from 'lucide-react';

export const TrainingPortal: React.FC = () => {
  const { drivers, portalTab } = useSimulation();

  // Quiz states
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const courses = [
    { id: 'c1', title: 'Defensive Driving & EV Fleet Ops', duration: '2.5 hrs', modules: 6, progress: 100, status: 'Completed' },
    { id: 'c2', title: 'Passenger Assistance Techniques (PAT)', duration: '4 hrs', modules: 8, progress: 75, status: 'In Progress' },
    { id: 'c3', title: 'Emergency Response & CPR Refresher', duration: '1.5 hrs', modules: 3, progress: 0, status: 'Locked' }
  ];

  const quizQuestions = [
    {
      q: 'When operating a wheelchair hydraulic lift, what is the mandatory first safety step?',
      options: [
        'Engage vehicle hazard warning lights and apply the heavy parking emergency brake.',
        'Help the rider unbuckle their safety belts before raising the lift.',
        'Lower the lift platform while the vehicle is slowly rolling forward.'
      ],
      correct: 0
    },
    {
      q: 'How should you assist a visually impaired rider boarding an EV sedan?',
      options: [
        'Pull their arm firmly to guide them into the seat face-forward.',
        'Place their hand on the door frame and seat back so they can orient themselves.',
        'Ask them to wait until another driver arrives to help.'
      ],
      correct: 1
    },
    {
      q: 'What is the correct protocol if a rider experiences medical distress mid-trip?',
      options: [
        'Cancel the ride on the dispatcher system and return to home base.',
        'Safely pull over to a secure curb, contact 911 dispatch immediately, and alert CommuniLink Operations.',
        'Accelerate to the destination as quickly as possible without stopping.'
      ],
      correct: 1
    }
  ];

  const handleAnswerClick = (index: number) => {
    setSelectedAnswer(index);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer === null) return;
    
    if (selectedAnswer === quizQuestions[currentQuestion].correct) {
      setQuizScore(prev => prev + 1);
    }

    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setSelectedAnswer(null);
    } else {
      setQuizFinished(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizStarted(true);
  };

  // Sort drivers for leaderboard
  const sortedDrivers = [...drivers].sort((a, b) => b.tripsCompleted - a.tripsCompleted);

  return (
    <div className="training-portal-container">
      {/* Header */}
      <div className="portal-header">
        <div>
          <h1 className="portal-title">Safety & Onboarding Academy</h1>
          <p className="portal-subtitle">Credential licensing, assessments, and volunteer recognition.</p>
        </div>
        <div className="user-profile-widget">
          <div className="academy-badge">
            <GraduationCap size={16} />
            <span>Driver Academy</span>
          </div>
          <Award size={20} color="var(--color-warning)" />
        </div>
      </div>

      {portalTab === 'dashboard' && (
        <div className="portal-grid">
          {/* Main academy items */}
          <div className="grid-main-col">
            
            {/* Courses Overview */}
            <div className="card">
              <h3>Volunteer Driver Curriculum</h3>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Verify your credentials to qualify for specialized accessibility shuttle shifts.</p>
              
              <div className="courses-list">
                {courses.map(c => (
                  <div key={c.id} className="course-item-card flex-between">
                    <div className="course-details">
                      <div className="flex-center" style={{ gap: '10px', justifyContent: 'flex-start' }}>
                        <BookOpen size={18} color="var(--accent-primary)" />
                        <strong>{c.title}</strong>
                      </div>
                      <div className="course-meta mt-1" style={{ marginTop: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <span>Duration: {c.duration}</span>
                        <span>•</span>
                        <span>{c.modules} Modules</span>
                      </div>
                    </div>
                    <div className="course-progress-indicator">
                      {c.progress === 100 ? (
                        <span className="badge badge-success">Completed</span>
                      ) : c.progress > 0 ? (
                        <div className="progress-mini-bar-box">
                          <span className="text-xs font-semibold mb-1" style={{ display: 'block' }}>{c.progress}% done</span>
                          <div className="p-mini-track"><div className="p-mini-fill" style={{ width: `${c.progress}%` }}></div></div>
                        </div>
                      ) : (
                        <span className="badge badge-danger">Locked</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Assessment quiz widget */}
            <div className="card mt-6" style={{ marginTop: '24px' }}>
              <div className="card-header">
                <h3>Required Assessment: First Aid & Safety</h3>
                <p className="text-xs text-muted">A short 3-question assessment covering passenger handling scenarios.</p>
              </div>

              {!quizStarted && !quizFinished ? (
                <div className="quiz-intro text-center" style={{ padding: '32px 0' }}>
                  <HelpCircle size={48} color="var(--accent-primary)" style={{ margin: '0 auto 16px' }} />
                  <h4>Ready to start the review?</h4>
                  <p className="text-sm text-muted max-w-sm mb-4" style={{ maxWidth: '380px', margin: '8px auto 16px' }}>
                    Score at least 2 out of 3 questions correct to obtain your digital safety certificate.
                  </p>
                  <button className="btn btn-primary" onClick={() => setQuizStarted(true)}>
                    <span>Begin Safety Quiz</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              ) : quizStarted && !quizFinished ? (
                <div className="quiz-active-block text-left">
                  <div className="quiz-progress-indicator flex-between mb-4" style={{ marginBottom: '16px' }}>
                    <span>Question {currentQuestion + 1} of 3</span>
                    <span className="text-xs text-muted">Required: 66% score</span>
                  </div>

                  <h3 className="quiz-question-title mb-4" style={{ marginBottom: '16px', fontSize: '1.15rem' }}>
                    {quizQuestions[currentQuestion].q}
                  </h3>

                  <div className="quiz-options-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {quizQuestions[currentQuestion].options.map((opt, idx) => (
                      <div 
                        key={idx} 
                        className={`quiz-option-card ${selectedAnswer === idx ? 'selected' : ''}`}
                        onClick={() => handleAnswerClick(idx)}
                      >
                        <span className="option-num">{String.fromCharCode(65 + idx)}</span>
                        <p>{opt}</p>
                      </div>
                    ))}
                  </div>

                  <button 
                    className="btn btn-accent mt-6 w-full" 
                    style={{ marginTop: '24px', width: '100%' }}
                    disabled={selectedAnswer === null}
                    onClick={handleNextQuestion}
                  >
                    {currentQuestion === quizQuestions.length - 1 ? 'Finish Assessment' : 'Next Question'}
                  </button>
                </div>
              ) : (
                <div className="quiz-finished-block text-center" style={{ padding: '32px 0' }}>
                  {quizScore >= 2 ? (
                    <div className="quiz-success fade-in">
                      <Award size={56} color="var(--color-success)" style={{ margin: '0 auto 16px' }} />
                      <h3 className="text-gradient">Certificate Issued!</h3>
                      <p className="text-sm text-muted">You scored {quizScore}/3. First Aid safety checklist has been updated in your profile.</p>
                      
                      {/* Visual Certificate Card */}
                      <div className="certificate-mock-card mt-6" style={{ margin: '24px auto', maxWidth: '400px' }}>
                        <div className="cert-border">
                          <h4>COMMUNILINK SAFETY ACADEMY</h4>
                          <h5>Certificate of Competency</h5>
                          <div className="cert-spacer"></div>
                          <p>Awarded for passing verification in</p>
                          <strong>Passenger Transit & Emergency Care</strong>
                          <span className="cert-seal">✓ SEAL</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="quiz-fail fade-in">
                      <HelpCircle size={48} color="var(--color-danger)" style={{ margin: '0 auto 16px' }} />
                      <h3>Assessment Incomplete</h3>
                      <p className="text-sm text-muted">You scored {quizScore}/3. You need at least 2 correct answers to pass the safety evaluation.</p>
                      <button className="btn btn-primary mt-4" style={{ marginTop: '16px' }} onClick={handleRestartQuiz}>Re-attempt Quiz</button>
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Sidebar Leaderboard */}
          <div className="grid-side-col">
            <div className="card">
              <div className="flex-center" style={{ gap: '10px', justifyContent: 'flex-start', marginBottom: '16px' }}>
                <Trophy size={20} color="var(--color-warning)" />
                <h3>Volunteer Standings</h3>
              </div>
              <p className="text-xs text-muted mb-4" style={{ marginBottom: '16px' }}>Top mileage and ride completions inside the regional network.</p>
              
              <div className="leaderboard-list">
                {sortedDrivers.slice(0, 4).map((d, index) => (
                  <div key={d.id} className="leaderboard-item flex-between">
                    <div className="flex-center" style={{ gap: '10px' }}>
                      <span className={`rank-badge rank-${index + 1}`}>{index + 1}</span>
                      <img className="driver-sm-avatar" src={d.avatar} alt="" />
                      <div>
                        <strong>{d.name.split(' ')[0]} {d.name.split(' ')[1]?.charAt(0)}.</strong>
                        <p className="text-xs text-muted">{d.rating} ★ rating</p>
                      </div>
                    </div>
                    <strong>{d.tripsCompleted} rides</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .training-portal-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .academy-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background-color: rgba(236, 72, 153, 0.08);
          color: #EC4899;
          font-weight: 600;
          font-size: 0.82rem;
          border-radius: var(--radius-full);
          border: 1px solid rgba(236, 72, 153, 0.15);
        }

        .course-item-card {
          padding: 16px 20px;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          margin-bottom: 12px;
          background-color: var(--bg-contrast);
          text-align: left;
        }

        .progress-mini-bar-box {
          width: 140px;
          text-align: left;
        }

        .p-mini-track {
          width: 100%;
          height: 4px;
          background-color: var(--border-color);
          border-radius: 2px;
          overflow: hidden;
        }

        .p-mini-fill {
          height: 100%;
          background-color: var(--accent-primary);
        }

        /* Quiz card list */
        .quiz-option-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 16px;
          cursor: pointer;
          transition: var(--transition-fast);
          background-color: var(--bg-card);
        }

        .quiz-option-card:hover {
          border-color: var(--accent-primary);
          background-color: var(--bg-contrast);
        }

        .quiz-option-card.selected {
          border-color: var(--accent-primary);
          background-color: rgba(14, 165, 233, 0.04);
          font-weight: 600;
        }

        .option-num {
          width: 24px;
          height: 24px;
          background-color: var(--bg-contrast);
          color: var(--text-primary);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.8rem;
          flex-shrink: 0;
        }

        .quiz-option-card.selected .option-num {
          background-color: var(--accent-primary);
          color: white;
        }

        /* Certificate Visual */
        .certificate-mock-card {
          border: 6px double var(--border-color);
          padding: 20px;
          background-color: #FFFDF9;
          position: relative;
        }

        .cert-border {
          border: 1px solid #D97706;
          padding: 32px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .cert-border h4 { font-size: 0.8rem; color: #B45309; font-weight: 700; letter-spacing: 0.08em; }
        .cert-border h5 { font-size: 1.15rem; font-family: var(--font-display); margin-top: 4px; }
        .cert-spacer { width: 60px; height: 1px; background-color: #D97706; margin: 16px 0; }
        .cert-border p { font-size: 0.72rem; color: var(--text-muted); }
        .cert-border strong { font-size: 0.95rem; color: var(--text-primary); margin-top: 6px; display: block; }
        .cert-seal {
          position: absolute;
          bottom: 24px;
          right: 32px;
          color: #D97706;
          font-size: 0.7rem;
          font-weight: 800;
          border: 2px solid #D97706;
          padding: 4px;
          border-radius: 50%;
          transform: rotate(-10deg);
        }

        /* Leaderboard */
        .leaderboard-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .leaderboard-item {
          padding: 10px;
          border-bottom: 1px solid var(--border-color);
        }

        .rank-badge {
          width: 24px;
          height: 24px;
          border-radius: 50%;
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .rank-1 { background-color: #FEF3C7; color: #D97706; }
        .rank-2 { background-color: #E2E8F0; color: #475569; }
        .rank-3 { background-color: #FFEDD5; color: #C2410C; }
        .rank-4 { background-color: var(--bg-contrast); color: var(--text-muted); }
      `}</style>
    </div>
  );
};
