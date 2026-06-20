import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import Scene from './Scene'
import './index.css'

function App() {
  const [view, setView] = useState('landing'); // 'landing', 'build', 'review'

  // Auth State
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  
  // Password Reset State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetData, setResetData] = useState({ email: '', old_password: '', new_password: '' });
  const [resetMessage, setResetMessage] = useState(null);

  // Template State
  const [template, setTemplate] = useState('modern');

  const handleNavigate = (targetView) => {
    if ((targetView === 'build' || targetView === 'review') && !token) {
      setView('login');
      setAuthError('Please log in to access this feature.');
      return;
    }
    setView(targetView);
  };

  const handleAuth = async (type) => {
    setAuthError(null);
    try {
      const endpoint = type === 'login' ? '/api/login' : '/api/signup';
      const body = type === 'login' 
        ? { email: loginData.email, password: loginData.password }
        : { name: signupData.name, email: signupData.email, password: signupData.password };

      const response = await fetch(`http://localhost:8000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || 'Authentication failed');

      if (type === 'login') {
        if (data.access_token) {
          localStorage.setItem('token', data.access_token);
          setToken(data.access_token);
          setUser(loginData.email);
          setView('landing');
        } else {
          setAuthError("Failed to authenticate.");
        }
      } else {
        setView('login');
        setAuthError('Signup successful! Please log in.');
      }
    } catch (error) {
      setAuthError('Connection error. Is the backend running?');
    }
  };

  const handleResetPassword = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resetData)
      });
      const data = await response.json();
      if (!response.ok) {
        setResetMessage({ type: 'error', text: data.detail || 'Failed to change password' });
      } else {
        setResetMessage({ type: 'success', text: data.message });
        setTimeout(() => {
          setShowResetModal(false);
          setResetMessage(null);
          setResetData({ email: '', old_password: '', new_password: '' });
        }, 2000);
      }
    } catch (error) {
      setResetMessage({ type: 'error', text: 'Server error. Please try again.' });
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  // Review State
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);
  const [error, setError] = useState(null);

  // Builder State
  const [resumeData, setResumeData] = useState({ name: '', email: '', summary: '', experience: '', skills: '' });
  const [jobDesc, setJobDesc] = useState('');
  const [bulletLoading, setBulletLoading] = useState(false);

  const handleGenerateBullets = async () => {
    setBulletLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/generate-bullets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_description: jobDesc,
          current_experience: resumeData.experience
        })
      });
      if (!response.ok) throw new Error('Failed to generate bullets.');
      const data = await response.json();
      setResumeData({...resumeData, experience: resumeData.experience + '\n\nAI Suggestions:\n' + data.generated_bullets});
    } catch(err) {
      alert("Error: " + err.message);
    } finally {
      setBulletLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;
    
    setFile(selectedFile);
    setLoading(true);
    setError(null);
    setReviewResult(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch('http://localhost:8000/api/review', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to review resume. Ensure Ollama and backend are running.');
      }

      const data = await response.json();
      setReviewResult(data.review);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderTemplate = () => {
    switch(template) {
      case 'classic':
        return (
          <div style={{ fontFamily: '"Times New Roman", Times, serif', color: 'black' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem', borderBottom: '1px solid #ccc', paddingBottom: '1rem' }}>
              <h1 style={{ fontSize: '2.5rem', margin: 0, fontWeight: 'normal' }}>{resumeData.name || 'Your Name'}</h1>
              <p style={{ color: '#555', margin: '0.5rem 0' }}>{resumeData.email || 'Email Address'}</p>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ borderBottom: '1px solid #ddd', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Professional Summary</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}>{resumeData.summary || 'Summary goes here...'}</p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ borderBottom: '1px solid #ddd', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Skills</h3>
              <p style={{ fontSize: '1rem', marginTop: '0.5rem' }}>{resumeData.skills || 'Skills go here...'}</p>
            </div>

            <div>
              <h3 style={{ borderBottom: '1px solid #ddd', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Experience</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}>{resumeData.experience || 'Experience goes here...'}</p>
            </div>
          </div>
        );
      case 'minimalist':
        return (
          <div style={{ fontFamily: '"Inter", "Helvetica Neue", Helvetica, sans-serif', color: '#111' }}>
            <div style={{ marginBottom: '2.5rem' }}>
              <h1 style={{ fontSize: '2rem', margin: 0, fontWeight: '600', letterSpacing: '-0.5px' }}>{resumeData.name || 'Your Name'}</h1>
              <p style={{ color: '#666', margin: '0.5rem 0', fontSize: '0.9rem' }}>{resumeData.email || 'Email Address'}</p>
            </div>
            
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ color: '#000', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>Summary</h3>
              <p style={{ fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{resumeData.summary || 'Summary goes here...'}</p>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ color: '#000', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>Skills</h3>
              <p style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>{resumeData.skills || 'Skills go here...'}</p>
            </div>

            <div>
              <h3 style={{ color: '#000', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>Experience</h3>
              <p style={{ fontSize: '0.95rem', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{resumeData.experience || 'Experience goes here...'}</p>
            </div>
          </div>
        );
      case 'executive':
        return (
          <div style={{ fontFamily: 'Georgia, serif', color: '#0f172a' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '2.5rem', margin: 0, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>{resumeData.name || 'Your Name'}</h1>
              <p style={{ color: '#334155', margin: '0.5rem 0', fontSize: '1rem' }}>{resumeData.email || 'Email Address'}</p>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#0f172a', borderTop: '2px solid #0f172a', borderBottom: '2px solid #0f172a', padding: '0.5rem 0', textTransform: 'uppercase', fontSize: '1.1rem', textAlign: 'center', letterSpacing: '1px' }}>Professional Summary</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '1rem', lineHeight: '1.7' }}>{resumeData.summary || 'Summary goes here...'}</p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#0f172a', borderTop: '2px solid #0f172a', borderBottom: '2px solid #0f172a', padding: '0.5rem 0', textTransform: 'uppercase', fontSize: '1.1rem', textAlign: 'center', letterSpacing: '1px' }}>Core Competencies</h3>
              <p style={{ fontSize: '1rem', marginTop: '1rem', textAlign: 'center', lineHeight: '1.7' }}>{resumeData.skills || 'Skills go here...'}</p>
            </div>

            <div>
              <h3 style={{ color: '#0f172a', borderTop: '2px solid #0f172a', borderBottom: '2px solid #0f172a', padding: '0.5rem 0', textTransform: 'uppercase', fontSize: '1.1rem', textAlign: 'center', letterSpacing: '1px' }}>Professional Experience</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '1rem', lineHeight: '1.7' }}>{resumeData.experience || 'Experience goes here...'}</p>
            </div>
          </div>
        );
      case 'modern':
      default:
        return (
          <div style={{ fontFamily: 'Arial, sans-serif', color: 'black' }}>
            <div style={{ textAlign: 'left', marginBottom: '2rem', borderBottom: '2px solid #3b82f6', paddingBottom: '1rem' }}>
              <h1 style={{ color: '#3b82f6', fontSize: '2.5rem', margin: 0, fontWeight: 'bold' }}>{resumeData.name || 'Your Name'}</h1>
              <p style={{ color: '#555', margin: '0.5rem 0', fontWeight: 'bold' }}>{resumeData.email || 'Email Address'}</p>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#333', borderBottom: '2px solid #3b82f6', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Professional Summary</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}>{resumeData.summary || 'Summary goes here...'}</p>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ color: '#333', borderBottom: '2px solid #3b82f6', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Skills</h3>
              <p style={{ fontSize: '1rem', marginTop: '0.5rem' }}>{resumeData.skills || 'Skills go here...'}</p>
            </div>

            <div>
              <h3 style={{ color: '#333', borderBottom: '2px solid #3b82f6', paddingBottom: '0.5rem', textTransform: 'uppercase', fontSize: '1.1rem' }}>Experience</h3>
              <p style={{ fontSize: '1rem', whiteSpace: 'pre-wrap', marginTop: '0.5rem' }}>{resumeData.experience || 'Experience goes here...'}</p>
            </div>
          </div>
        );
    }
  };

  return (
    <>
      <div className="bg-gradient"></div>
      
      {/* 3D Background specifically for the Landing View */}
      {view === 'landing' && (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: -1 }}>
          <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
            <Scene />
          </Canvas>
        </div>
      )}

      <div className="container slide-up" style={{ position: 'relative', zIndex: 1, pointerEvents: 'none' }}>
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', pointerEvents: 'auto' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
            <span className="text-gradient">Resume</span>AI
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', justifyContent: 'center' }}>
            <button className="btn btn-outline" style={{ border: 'none' }} onClick={() => handleNavigate('landing')}>Home</button>
            <button className="btn btn-outline" style={{ border: 'none' }} onClick={() => handleNavigate('review')}>Review</button>
            <button className="btn btn-primary" onClick={() => handleNavigate('build')}>Build</button>
            
            <div className="nav-separator" style={{ width: '1px', height: '2rem', background: 'var(--color-border)', margin: '0 0.5rem' }}></div>
            
            {token ? (
              <div style={{ marginLeft: '1rem' }}>
                <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <div className="auth-action-btns" style={{ display: 'flex', gap: '1rem', marginLeft: '1rem' }}>
                <button className="btn btn-outline" onClick={() => setView('login')}>Login</button>
                <button className="btn btn-primary" onClick={() => setView('signup')}>Sign Up</button>
              </div>
            )}
          </div>
        </nav>

        {view === 'landing' && (
          <main style={{ textAlign: 'center', marginTop: '6rem', pointerEvents: 'none' }}>
            <h1 className="fade-in" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>Land Your Dream Job with <br/><span className="text-gradient">AI-Powered Resumes</span></h1>
            <p className="fade-in" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 2rem', animationDelay: '0.2s', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Create ATS-friendly resumes from scratch, or get an instant, intelligent review of your existing resume to boost your interview chances.
            </p>
            <div className="fade-in" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', animationDelay: '0.4s', pointerEvents: 'auto' }}>
              <button className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }} onClick={() => handleNavigate('build')}>
                Start Building Free
              </button>
              <button className="btn btn-outline" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }} onClick={() => handleNavigate('review')}>
                Upload for Review
              </button>
            </div>
            
            <div className="glass-panel fade-in stats-row" style={{ marginTop: '5rem', display: 'flex', justifyContent: 'space-around', animationDelay: '0.6s', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>100%</h3>
                <p>ATS Compatibility</p>
              </div>
              <div>
                <h3 style={{ fontSize: '2rem', color: 'var(--color-secondary)' }}>Llama 3</h3>
                <p>Powered by Open Source AI</p>
              </div>
              <div>
                <h3 style={{ fontSize: '2rem', color: 'var(--color-text)' }}>Seconds</h3>
                <p>To analyze & improve</p>
              </div>
            </div>
          </main>
        )}

        {view === 'build' && (
          <div className="glass-panel slide-up" style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', pointerEvents: 'auto' }}>
            <div style={{ flex: '1 1 100%', minWidth: '280px' }} className="builder-controls">
              <h2>Builder Studio</h2>
              
              <label>Full Name</label>
              <input type="text" value={resumeData.name} onChange={e => setResumeData({...resumeData, name: e.target.value})} placeholder="John Doe" />
              
              <label>Email</label>
              <input type="email" value={resumeData.email} onChange={e => setResumeData({...resumeData, email: e.target.value})} placeholder="john@example.com" />
              
              <label>Professional Summary</label>
              <textarea rows="3" value={resumeData.summary} onChange={e => setResumeData({...resumeData, summary: e.target.value})} placeholder="Experienced software engineer..."></textarea>
              
              <label>Skills</label>
              <input type="text" value={resumeData.skills} onChange={e => setResumeData({...resumeData, skills: e.target.value})} placeholder="React, Python, SQL" />

              <div style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button style={{ padding: '0.5rem' }} className={`btn ${template === 'modern' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTemplate('modern')}>Modern</button>
                <button style={{ padding: '0.5rem' }} className={`btn ${template === 'classic' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTemplate('classic')}>Classic</button>
                <button style={{ padding: '0.5rem' }} className={`btn ${template === 'minimalist' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTemplate('minimalist')}>Minimalist</button>
                <button style={{ padding: '0.5rem' }} className={`btn ${template === 'executive' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTemplate('executive')}>Executive</button>
              </div>

              <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid var(--color-primary)', borderRadius: 'var(--radius-md)', background: 'rgba(59, 130, 246, 0.05)' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>✨ AI Bullet Generator</h3>
                <label style={{marginTop: 0}}>Target Job Description</label>
                <textarea rows="2" value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Paste the job description here..."></textarea>
                
                <label>Rough Experience Notes</label>
                <textarea rows="4" value={resumeData.experience} onChange={e => setResumeData({...resumeData, experience: e.target.value})} placeholder="Worked on the backend API, made it 20% faster..."></textarea>
                
                <button className="btn btn-primary" style={{ marginTop: '1rem', width: '100%' }} onClick={handleGenerateBullets} disabled={bulletLoading}>
                  {bulletLoading ? 'Generating...' : 'Enhance with AI'}
                </button>
              </div>
            </div>
            
            <div style={{ flex: '1 1 100%', minWidth: '280px', backgroundColor: 'white', padding: '3rem', borderRadius: 'var(--radius-md)', boxShadow: '0 10px 25px rgba(0,0,0,0.5)', minHeight: '600px' }} className="resume-preview">
              {renderTemplate()}
              
              <button className="btn btn-outline print-hide" style={{ marginTop: '3rem', width: '100%', borderColor: '#ccc', color: '#333' }} onClick={() => window.print()}>
                🖨️ Export to PDF
              </button>
            </div>
          </div>
        )}

        {/* Auth Pages (Split Screen + 3D Flip Card) */}
        {['login', 'signup'].includes(view) && (
          <div className="glass-panel slide-up" style={{ display: 'flex', flexWrap: 'wrap', overflow: 'hidden', padding: 0, minHeight: '600px', pointerEvents: 'auto', border: '1px solid rgba(59, 130, 246, 0.3)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
            
            {/* Left Side: Background Image */}
            <div style={{ flex: '1 1 300px', minHeight: '300px', background: 'url(/auth-bg.png) center/cover no-repeat', display: 'flex', alignItems: 'flex-end', padding: '2rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95), rgba(15,23,42,0.1))' }}></div>
              
              {/* Moving Objects */}
              <div className="floating-orb" style={{ width: '150px', height: '150px', bottom: '-20%', left: '10%', animationDuration: '12s', animationDelay: '0s' }}></div>
              <div className="floating-orb" style={{ width: '80px', height: '80px', bottom: '-10%', left: '50%', animationDuration: '18s', animationDelay: '2s' }}></div>
              <div className="floating-orb" style={{ width: '200px', height: '200px', bottom: '-30%', left: '80%', animationDuration: '20s', animationDelay: '5s' }}></div>
              <div className="floating-orb" style={{ width: '120px', height: '120px', bottom: '-15%', left: '30%', animationDuration: '15s', animationDelay: '8s' }}></div>

              <div style={{ position: 'relative', zIndex: 1 }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', textShadow: '0 2px 10px rgba(0,0,0,0.8)' }}>Your Career, <br/><span className="text-gradient">Supercharged.</span></h2>
                <p style={{ fontSize: '1.1rem', color: '#cbd5e1', textShadow: '0 2px 5px rgba(0,0,0,0.8)', fontWeight: '500' }}>Join professionals landing their dream jobs with AI-crafted resumes and insights.</p>
              </div>
            </div>

            {/* Right Side: 3D Flip Form */}
            <div style={{ flex: '1 1 300px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'rgba(15, 23, 42, 0.4)' }}>
              <div className="perspective-container" style={{ width: '100%', maxWidth: '380px', margin: '0 auto', minHeight: '520px' }}>
                <div className={`auth-card ${view === 'signup' ? 'is-flipped' : ''}`}>
                
                {/* LOGIN FACE (Front) */}
                <div className="auth-face glass-panel" style={{ padding: '3rem 2rem', border: '1px solid rgba(59, 130, 246, 0.3)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>👋</div>
                    <h2 style={{ fontSize: '2rem', background: 'linear-gradient(to right, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Welcome Back</h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>Log in to access your resumes.</p>
                  </div>
                  
                  {authError && view === 'login' && <div style={{ color: '#ef4444', marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.3)', textAlign: 'center' }}>{authError}</div>}
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Custom Email Input */}
                    <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #3b82f6', fontSize: '1.2rem' }}>
                        📧
                      </div>
                      <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 'bold', marginBottom: '0.25rem' }}>Email Address <span style={{color: '#ef4444'}}>*</span></label>
                        <input type="email" value={loginData.email} onChange={e => setLoginData({...loginData, email: e.target.value})} placeholder="Enter your email" style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', padding: 0, fontSize: '1rem', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
                      </div>
                    </div>

                    {/* Custom Password Input */}
                    <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #8b5cf6', fontSize: '1.2rem' }}>
                        🔒
                      </div>
                      <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.8rem', color: '#8b5cf6', fontWeight: 'bold', marginBottom: '0.25rem' }}>Password <span style={{color: '#ef4444'}}>*</span></label>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <input type={showPassword ? "text" : "password"} value={loginData.password} onChange={e => setLoginData({...loginData, password: e.target.value})} placeholder="••••••••" style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', padding: 0, fontSize: '1rem', outline: 'none', borderRadius: 0, boxShadow: 'none', letterSpacing: showPassword ? 'normal' : '0.2rem' }} />
                          <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1rem', marginLeft: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.7, padding: 0 }} title={showPassword ? "Hide Password" : "Show Password"}>
                              {showPassword ? '🙈' : '👁️'}
                            </button>
                            <span style={{ fontSize: '0.85rem', color: '#3b82f6', cursor: 'pointer' }} onMouseOver={e=>e.target.style.textDecoration='underline'} onMouseOut={e=>e.target.style.textDecoration='none'} onClick={() => {setShowResetModal(true); setResetData({...resetData, email: loginData.email}); setResetMessage(null);}}>Forgot password?</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: '2.5rem', padding: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }} onClick={() => handleAuth('login')}>
                    Log In to Dashboard
                  </button>
                  
                  <div style={{ marginTop: '2rem', fontSize: '0.95rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                    New here? <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', cursor: 'pointer', transition: 'color 0.2s' }} onClick={() => {setView('signup'); setAuthError(null);}}>Create an account</span>
                  </div>
                </div>

                {/* SIGNUP FACE (Back) */}
                <div className="auth-face auth-back glass-panel" style={{ padding: '3rem 2rem', border: '1px solid rgba(139, 92, 246, 0.3)', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✨</div>
                    <h2 style={{ fontSize: '2rem', background: 'linear-gradient(to right, #8b5cf6, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Create Account</h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginTop: '0.5rem' }}>Start building your ATS-friendly resume.</p>
                  </div>
                  
                  {authError && view === 'signup' && <div style={{ color: '#ef4444', marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239, 68, 68, 0.3)', textAlign: 'center' }}>{authError}</div>}
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Custom Name Input */}
                    <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #ec4899', fontSize: '1.2rem' }}>
                        👤
                      </div>
                      <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.8rem', color: '#ec4899', fontWeight: 'bold', marginBottom: '0.25rem' }}>Full Name <span style={{color: '#ef4444'}}>*</span></label>
                        <input type="text" value={signupData.name} onChange={e => setSignupData({...signupData, name: e.target.value})} placeholder="Enter your full name" style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', padding: 0, fontSize: '1rem', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
                      </div>
                    </div>

                    {/* Custom Email Input */}
                    <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #8b5cf6', fontSize: '1.2rem' }}>
                        📧
                      </div>
                      <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                        <label style={{ fontSize: '0.8rem', color: '#8b5cf6', fontWeight: 'bold', marginBottom: '0.25rem' }}>Email Address <span style={{color: '#ef4444'}}>*</span></label>
                        <input type="email" value={signupData.email} onChange={e => setSignupData({...signupData, email: e.target.value})} placeholder="Enter your email" style={{ width: '100%', background: 'transparent', border: 'none', color: 'white', padding: 0, fontSize: '1rem', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
                      </div>
                    </div>

                    {/* Custom Password Input */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', overflow: 'hidden' }}>
                        <div style={{ padding: '0 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #3b82f6', fontSize: '1.2rem' }}>
                          🔒
                        </div>
                        <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                          <label style={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 'bold', marginBottom: '0.25rem' }}>Password <span style={{color: '#ef4444'}}>*</span> <span style={{color: '#888', fontWeight: 'normal'}}>(min 8 chars)</span></label>
                          <div style={{ display: 'flex', alignItems: 'center' }}>
                            <input type={showPassword ? "text" : "password"} value={signupData.password} onChange={e => setSignupData({...signupData, password: e.target.value})} placeholder="••••••••" style={{ flex: 1, background: 'transparent', border: 'none', color: 'white', padding: 0, fontSize: '1rem', outline: 'none', borderRadius: 0, boxShadow: 'none', letterSpacing: showPassword ? 'normal' : '0.2rem' }} />
                            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1rem', marginLeft: '0.5rem', display: 'flex', alignItems: 'center' }}>
                              <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', opacity: 0.7, padding: 0 }} title={showPassword ? "Hide Password" : "Show Password"}>
                                {showPassword ? '🙈' : '👁️'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Password Strength Indicator */}
                      {signupData.password.length > 0 && (
                        <div style={{ display: 'flex', gap: '4px', height: '4px', padding: '0 0.5rem' }}>
                          <div style={{ flex: 1, background: signupData.password.length > 3 ? '#10b981' : '#ef4444', borderRadius: '2px', transition: 'background 0.3s' }}></div>
                          <div style={{ flex: 1, background: signupData.password.length > 6 ? '#10b981' : 'rgba(255,255,255,0.1)', borderRadius: '2px', transition: 'background 0.3s' }}></div>
                          <div style={{ flex: 1, background: signupData.password.length >= 8 && /[A-Z]/.test(signupData.password) && /[0-9]/.test(signupData.password) ? '#10b981' : 'rgba(255,255,255,0.1)', borderRadius: '2px', transition: 'background 0.3s' }}></div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: '2.5rem', padding: '1rem', fontSize: '1.1rem', fontWeight: 'bold', background: 'linear-gradient(to right, #8b5cf6, #ec4899)' }} onClick={() => handleAuth('signup')}>
                    Create Free Account
                  </button>
                  
                  <div style={{ marginTop: '2rem', fontSize: '0.95rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                    Already have an account? <span style={{ color: 'var(--color-primary)', fontWeight: 'bold', cursor: 'pointer', transition: 'color 0.2s' }} onClick={() => {setView('login'); setAuthError(null);}}>Log in</span>
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </div>
        )}

        {view === 'review' && (
          <div className="glass-panel slide-up" style={{ pointerEvents: 'auto' }}>
            <h2>ATS Resume Reviewer</h2>
            <p style={{marginBottom: '2rem'}}>Upload your existing resume to get an ATS score and actionable AI feedback.</p>
            
            {!reviewResult && !loading && (
              <div style={{ border: '2px dashed var(--color-border)', borderRadius: 'var(--radius-lg)', padding: '4rem 2rem', textAlign: 'center', transition: 'var(--transition)' }} onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--color-primary)'} onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
                <h3>Upload your resume here</h3>
                <p>Supports PDF files up to 5MB</p>
                <input type="file" style={{ display: 'none' }} id="resume-upload" accept=".pdf" onChange={handleFileUpload} />
                <label htmlFor="resume-upload" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Files</label>
              </div>
            )}

            {loading && (
              <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                <div style={{ fontSize: '3rem', animation: 'pulseBg 1.5s infinite' }}>⏳</div>
                <h3>Analyzing your resume with Llama 3...</h3>
                <p>This may take a few seconds.</p>
              </div>
            )}

            {error && (
              <div style={{ padding: '2rem', border: '1px solid #ef4444', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', marginTop: '2rem' }}>
                <h4>Error</h4>
                <p>{error}</p>
                <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={() => setError(null)}>Try Again</button>
              </div>
            )}

            {reviewResult && (
              <div className="fade-in" style={{ marginTop: '2rem', textAlign: 'left' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h3>Review Results for {file?.name}</h3>
                  <button className="btn btn-outline" onClick={() => { setReviewResult(null); setFile(null); }}>Review Another</button>
                </div>
                <div style={{ backgroundColor: 'rgba(0,0,0,0.2)', padding: '2rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.95rem', lineHeight: '1.6' }}>
                  {reviewResult}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Change Password Modal */}
      {showResetModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel slide-up modal-animate" style={{ width: '90%', maxWidth: '400px', padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}>
            <button onClick={() => setShowResetModal(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'white', fontSize: '1.5rem', cursor: 'pointer', opacity: 0.7 }}>&times;</button>
            <h3 style={{ textAlign: 'center', fontSize: '1.5rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>Change Password</h3>
            
            {resetMessage && (
              <div style={{ padding: '0.75rem', borderRadius: '4px', textAlign: 'center', background: resetMessage.type === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)', border: `1px solid ${resetMessage.type === 'error' ? '#ef4444' : '#10b981'}`, color: resetMessage.type === 'error' ? '#ef4444' : '#10b981' }}>
                {resetMessage.text}
              </div>
            )}
            
            <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #3b82f6' }}>📧</div>
              <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 'bold' }}>Email Address</label>
                <input type="email" value={resetData.email} onChange={e => setResetData({...resetData, email: e.target.value})} placeholder="your@email.com" style={{ width: '100%', background: 'none', border: 'none', color: 'white', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #f59e0b' }}>🔑</div>
              <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.8rem', color: '#f59e0b', fontWeight: 'bold' }}>Old Password</label>
                <input type="password" value={resetData.old_password} onChange={e => setResetData({...resetData, old_password: e.target.value})} placeholder="••••••••" style={{ width: '100%', background: 'none', border: 'none', color: 'white', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '6px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ padding: '0 1rem', display: 'flex', alignItems: 'center', borderRight: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid #10b981' }}>🔒</div>
              <div style={{ flex: 1, padding: '0.5rem 1rem', display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 'bold' }}>New Password</label>
                <input type="password" value={resetData.new_password} onChange={e => setResetData({...resetData, new_password: e.target.value})} placeholder="••••••••" style={{ width: '100%', background: 'none', border: 'none', color: 'white', outline: 'none', borderRadius: 0, boxShadow: 'none' }} />
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleResetPassword} style={{ marginTop: '1rem', padding: '1rem', fontSize: '1.1rem', fontWeight: 'bold' }}>
              Update Password
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default App
