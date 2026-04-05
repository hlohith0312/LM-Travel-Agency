import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const STATS = [
  { icon: '🎫', value: 12847, label: 'Total Bookings' },
  { icon: '👥', value: 4291, label: 'Happy Customers' },
  { icon: '🚌', value: 342, label: 'Bus Routes' },
  { icon: '🚂', value: 189, label: 'Train Routes' },
  { icon: '✈️', value: 567, label: 'Flights Managed' },
];

function AnimatedCounter({ target, duration = 2000 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start = Math.min(start + step, target);
      setCount(start);
      if (start >= target) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return <span>{count.toLocaleString()}</span>;
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const { adminLogin, isAdminAuthenticated } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    if (isAdminAuthenticated) navigate('/admin', { replace: true });
  }, [isAdminAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
      setShake(true);
      setTimeout(() => setShake(false), 600);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Inter', sans-serif" }}>

      {/* ── LEFT PANEL ─────────────────────────────────── */}
      <div style={{
        width: '42%', background: 'linear-gradient(145deg, #0f172a 0%, #1e3a5f 60%, #0f2a4a 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
        padding: '48px 40px', position: 'relative', overflow: 'hidden'
      }}>
        {/* Background circles */}
        <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(59,130,246,0.08)' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-40px', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(59,130,246,0.06)' }} />

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '48px', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: '52px', marginBottom: '12px' }}>✈️</div>
          <h1 style={{ color: '#fff', fontSize: '28px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px' }}>LM Travel Agency</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', margin: '8px 0 0', letterSpacing: '2px', textTransform: 'uppercase' }}>Operations &amp; Management Portal</p>
        </div>

        {/* Stats */}
        <div style={{ width: '100%', maxWidth: '320px', position: 'relative', zIndex: 1 }}>
          {STATS.map((s, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '16px',
              padding: '14px 20px', marginBottom: '10px',
              background: 'rgba(255,255,255,0.06)', borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(4px)',
              transition: 'transform 0.2s',
            }}>
              <span style={{ fontSize: '22px' }}>{s.icon}</span>
              <div>
                <div style={{ color: '#fff', fontSize: '20px', fontWeight: 800, lineHeight: 1 }}>
                  <AnimatedCounter target={s.value} duration={1800 + i * 200} />
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12px', fontWeight: 500, marginTop: '2px' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Testimonial */}
        <div style={{
          marginTop: '32px', padding: '20px 24px', maxWidth: '320px', width: '100%',
          background: 'rgba(255,255,255,0.05)', borderRadius: '12px', borderLeft: '3px solid #3b82f6',
          position: 'relative', zIndex: 1
        }}>
          <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.7, margin: 0, fontStyle: 'italic' }}>
            "Managing 500+ bookings daily has never been easier with this panel."
          </p>
          <p style={{ color: '#64748b', fontSize: '12px', margin: '10px 0 0', fontWeight: 600 }}>— Operations Manager, LM Travel</p>
        </div>
      </div>

      {/* ── RIGHT PANEL ─────────────────────────────────── */}
      <div style={{
        flex: 1, background: '#ffffff', display: 'flex', flexDirection: 'column',
        justifyContent: 'center', alignItems: 'center', padding: '48px 60px'
      }}>
        <div style={{ width: '100%', maxWidth: '440px' }}>

          {/* Header */}
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.5px' }}>Welcome Back 👋</h2>
            <p style={{ color: '#64748b', fontSize: '15px', margin: '8px 0 0' }}>Sign in to LM Travel Admin Panel</p>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              padding: '12px 16px', marginBottom: '20px', borderRadius: '10px',
              background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626',
              fontSize: '14px', fontWeight: 500
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Form */}
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            style={{
              animation: shake ? 'adminShake 0.5s ease' : 'none',
            }}
          >
            <style>{`
              @keyframes adminShake {
                0%,100% { transform: translateX(0); }
                15% { transform: translateX(-8px); }
                30% { transform: translateX(8px); }
                45% { transform: translateX(-6px); }
                60% { transform: translateX(6px); }
                75% { transform: translateX(-3px); }
                90% { transform: translateX(3px); }
              }
              .admin-input:focus { outline: none; border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
              .admin-btn:hover { background: #2563eb !important; transform: translateY(-1px); }
              .admin-btn:active { transform: translateY(0); }
              .admin-btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
            `}</style>

            {/* Email */}
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                Email Address
              </label>
              <input
                className="admin-input"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@lmtravel.com"
                style={{
                  width: '100%', padding: '13px 16px', fontSize: '15px',
                  border: '2px solid #e5e7eb', borderRadius: '10px', background: '#f9fafb',
                  color: '#0f172a', boxSizing: 'border-box', transition: 'border 0.2s, box-shadow 0.2s'
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  className="admin-input"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{
                    width: '100%', padding: '13px 48px 13px 16px', fontSize: '15px',
                    border: '2px solid #e5e7eb', borderRadius: '10px', background: '#f9fafb',
                    color: '#0f172a', boxSizing: 'border-box', transition: 'border 0.2s, box-shadow 0.2s'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  style={{
                    position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#6b7280'
                  }}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#374151', cursor: 'pointer' }}>
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#3b82f6' }} />
                Remember me on this device
              </label>
              <a href="#" style={{ fontSize: '13px', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Forgot Password?</a>
            </div>

            {/* Sign In Button */}
            <button
              className="admin-btn"
              type="submit"
              disabled={loading}
              style={{
                width: '100%', padding: '15px', background: '#3b82f6', color: '#fff',
                border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: 700,
                cursor: 'pointer', letterSpacing: '0.5px', transition: 'all 0.2s', marginBottom: '20px'
              }}
            >
              {loading ? '⏳ Signing in...' : 'SIGN IN TO DASHBOARD'}
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
              <span style={{ fontSize: '13px', color: '#9ca3af', fontWeight: 500 }}>or</span>
              <div style={{ flex: 1, height: '1px', background: '#e5e7eb' }} />
            </div>

            {/* Google Workspace button */}
            <button
              type="button"
              style={{
                width: '100%', padding: '13px', background: '#fff', color: '#374151',
                border: '2px solid #e5e7eb', borderRadius: '10px', fontSize: '14px', fontWeight: 600,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                transition: 'border 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#3b82f6'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e7eb'}
            >
              🔑 Login with Google Workspace
            </button>
          </form>

          {/* Footer */}
          <div style={{ marginTop: '32px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
              🔒 256-bit SSL encrypted. Access limited to authorized LM Travel staff only.
            </p>
            <p style={{ fontSize: '12px', color: '#9ca3af', margin: '6px 0 0' }}>
              Having trouble? <a href="#" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>Contact IT Support</a>
            </p>
          </div>


        </div>
      </div>
    </div>
  );
}
