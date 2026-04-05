import { useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

// Sub-pages
const AdminDashboard  = lazy(() => import('./AdminDashboard'));
const AdminBookings   = lazy(() => import('./AdminBookings'));
const AdminCustomers  = lazy(() => import('./AdminCustomers'));
const AdminRevenue    = lazy(() => import('./AdminRevenue'));
const AdminOffers     = lazy(() => import('./AdminOffers'));
const AdminSupport    = lazy(() => import('./AdminSupport'));
const AdminSettings   = lazy(() => import('./AdminSettings'));
const AdminLogs       = lazy(() => import('./AdminLogs'));
const AdminWebsite    = lazy(() => import('./AdminWebsite'));
const AdminAnalytics  = lazy(() => import('./AdminAnalytics'));

const ROLE_LABEL = {
  super_admin: 'Super Admin', operations: 'Operations', finance: 'Finance',
  support: 'Support', content: 'Content', read_only: 'Read Only'
};
const ROLE_COLOR = {
  super_admin: '#7c3aed', operations: '#2563eb', finance: '#059669',
  support: '#d97706', content: '#db2777', read_only: '#6b7280'
};

const NAV = [
  { section: 'OVERVIEW', items: [
    { to: '/admin', icon: '📊', label: 'Dashboard', exact: true },
    { to: '/admin/analytics', icon: '📈', label: 'Analytics' },
    { to: '/admin/website', icon: '🌐', label: 'View Website' },
  ]},
  { section: 'BOOKINGS', items: [
    { to: '/admin/bookings', icon: '🎫', label: 'All Bookings' },
    { to: '/admin/bookings/bus', icon: '🚌', label: 'Bus Bookings' },
    { to: '/admin/bookings/train', icon: '🚂', label: 'Train Bookings' },
    { to: '/admin/bookings/flight', icon: '✈️', label: 'Flight Bookings' },
    { to: '/admin/bookings/hotel', icon: '🏨', label: 'Hotel Bookings' },
    { to: '/admin/bookings/package', icon: '🎒', label: 'Package Bookings' },
  ]},
  { section: 'CUSTOMERS', items: [
    { to: '/admin/customers', icon: '👥', label: 'All Customers' },
    { to: '/admin/support', icon: '🎧', label: 'Support Tickets', badge: true },
  ]},
  { section: 'FINANCE', items: [
    { to: '/admin/finance', icon: '💰', label: 'Revenue' },
  ]},
  { section: 'MARKETING', items: [
    { to: '/admin/offers', icon: '📣', label: 'Offers & Coupons' },
  ]},
  { section: 'SYSTEM', items: [
    { to: '/admin/settings', icon: '⚙️', label: 'Settings' },
    { to: '/admin/logs', icon: '📋', label: 'Activity Logs' },
  ]},
];

function Spinner() {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'200px' }}>
      <div style={{ width:'40px', height:'40px', border:'3px solid #e5e7eb', borderTop:'3px solid #3b82f6', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function AdminLayout() {
  const { adminUser, adminLogout } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const SIDEBAR_W = sidebarCollapsed ? 64 : 240;

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login', { replace: true });
  };

  const NOTIFICATIONS = [
    { type: 'success', text: 'New booking: LM20254B8392', time: '5m ago' },
    { type: 'warning', text: 'Payment failed: Flight BOM-DEL', time: '1h ago' },
    { type: 'error',   text: 'Refund overdue — LM20254B7291', time: '2h ago' },
    { type: 'info',    text: '89 new customers registered this week', time: 'Today' },
  ];
  const NOTIF_COLOR = { success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6' };

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <div style={{ display:'flex', height:'100vh', background:'#f8fafc', fontFamily:"'Inter', sans-serif", overflow:'hidden' }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #f1f5f9; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
        .nav-item { transition: all 0.15s; }
        .nav-item:hover { background: rgba(59,130,246,0.08) !important; }
        .admin-content { overflow-y: auto; }
      `}</style>

      {/* ── SIDEBAR ───────────────────────────────────── */}
      <aside style={{
        width: SIDEBAR_W, minWidth: SIDEBAR_W, background: '#0f172a', color: '#fff',
        display: 'flex', flexDirection: 'column', transition: 'width 0.25s ease', overflow: 'hidden',
        borderRight: '1px solid #1e293b', flexShrink: 0, position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 100
      }}>
        {/* Logo area */}
        <div style={{ padding: '20px 16px', borderBottom: '1px solid #1e293b', display:'flex', alignItems:'center', gap:'10px', minHeight:'64px' }}>
          <span style={{ fontSize:'24px', flexShrink: 0 }}>✈️</span>
          {!sidebarCollapsed && (
            <div>
              <div style={{ fontWeight: 800, fontSize: '14px', letterSpacing: '-0.3px', whiteSpace:'nowrap' }}>LM Travel</div>
              <div style={{ fontSize: '10px', color: '#64748b', letterSpacing: '1px', textTransform: 'uppercase' }}>Admin Panel</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 8px' }}>
          {NAV.map(group => (
            <div key={group.section}>
              {!sidebarCollapsed && (
                <div style={{ fontSize: '10px', fontWeight: 700, color: '#475569', letterSpacing: '1.2px', padding: '16px 8px 6px' }}>
                  {group.section}
                </div>
              )}
              {group.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  title={sidebarCollapsed ? item.label : ''}
                  className="nav-item"
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: sidebarCollapsed ? '10px' : '10px 12px',
                    borderRadius: '8px', marginBottom: '2px', textDecoration: 'none',
                    color: isActive(item.to, item.exact) ? '#fff' : '#94a3b8',
                    background: isActive(item.to, item.exact) ? 'rgba(59,130,246,0.25)' : 'transparent',
                    borderLeft: isActive(item.to, item.exact) ? '3px solid #3b82f6' : '3px solid transparent',
                    fontWeight: isActive(item.to, item.exact) ? 700 : 500,
                    fontSize: '13px', justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                  }}
                >
                  <span style={{ fontSize: '16px', flexShrink: 0 }}>{item.icon}</span>
                  {!sidebarCollapsed && <span style={{ whiteSpace:'nowrap' }}>{item.label}</span>}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* Admin User at bottom */}
        <div style={{ padding: '12px', borderTop: '1px solid #1e293b' }}>
          {!sidebarCollapsed && adminUser && (
            <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'10px' }}>
              <div style={{
                width:'34px', height:'34px', borderRadius:'50%', background:'#3b82f6',
                display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800,
                fontSize:'13px', flexShrink:0
              }}>
                {adminUser.avatar_initials || adminUser.name?.charAt(0) || 'A'}
              </div>
              <div>
                <div style={{ fontSize:'12px', fontWeight:700, color:'#f1f5f9', whiteSpace:'nowrap', overflow:'hidden', maxWidth:'130px', textOverflow:'ellipsis' }}>
                  {adminUser.name}
                </div>
                <div style={{
                  fontSize:'10px', fontWeight:700, padding:'1px 6px', borderRadius:'4px', marginTop:'2px',
                  background: ROLE_COLOR[adminUser.role] + '33', color: ROLE_COLOR[adminUser.role],
                  display:'inline-block', textTransform:'uppercase', letterSpacing:'0.5px'
                }}>
                  {ROLE_LABEL[adminUser.role]}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── MAIN AREA ────────────────────────────────── */}
      <div style={{ marginLeft: SIDEBAR_W, flex: 1, display: 'flex', flexDirection: 'column', transition: 'margin 0.25s', minWidth: 0 }}>

        {/* ── TOP NAVBAR ─────────────────────────────── */}
        <header style={{
          height: '64px', background: '#fff', borderBottom: '1px solid #e5e7eb',
          display: 'flex', alignItems: 'center', padding: '0 24px', gap: '16px',
          position: 'sticky', top: 0, zIndex: 90, flexShrink: 0
        }}>
          {/* Hamburger */}
          <button onClick={() => setSidebarCollapsed(c => !c)} style={{
            background:'none', border:'none', cursor:'pointer', padding:'8px', borderRadius:'8px',
            fontSize:'20px', color:'#374151', flexShrink:0
          }}>☰</button>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: '480px', position: 'relative' }}>
            <span style={{ position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', color:'#9ca3af', fontSize:'16px' }}>🔍</span>
            <input
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              placeholder="Search bookings, customers... (Ctrl+K)"
              style={{
                width:'100%', padding:'9px 16px 9px 38px', border:'1.5px solid #e5e7eb', borderRadius:'8px',
                fontSize:'13px', color:'#374151', background:'#f9fafb', outline:'none'
              }}
            />
          </div>

          <div style={{ display:'flex', alignItems:'center', gap:'12px', marginLeft:'auto' }}>
            {/* View Website */}
            <NavLink to="/admin/website" style={{
              display:'flex', alignItems:'center', gap:'6px', padding:'8px 14px',
              border:'1.5px solid #3b82f6', borderRadius:'8px', color:'#3b82f6',
              textDecoration:'none', fontSize:'13px', fontWeight:600, whiteSpace:'nowrap'
            }}>
              🌐 <span>View Website</span>
            </NavLink>

            {/* Notifications */}
            <div style={{ position:'relative' }}>
              <button onClick={() => { setShowNotifications(n => !n); setShowUserMenu(false); }}
                style={{ background:'none', border:'none', cursor:'pointer', fontSize:'22px', position:'relative', padding:'4px' }}>
                🔔
                <span style={{
                  position:'absolute', top:0, right:0, width:'16px', height:'16px', background:'#ef4444',
                  borderRadius:'50%', fontSize:'10px', fontWeight:800, color:'#fff',
                  display:'flex', alignItems:'center', justifyContent:'center'
                }}>4</span>
              </button>
              {showNotifications && (
                <div style={{
                  position:'absolute', right:0, top:'calc(100% + 8px)', width:'320px',
                  background:'#fff', border:'1px solid #e5e7eb', borderRadius:'12px',
                  boxShadow:'0 10px 40px rgba(0,0,0,0.12)', overflow:'hidden', zIndex:200
                }}>
                  <div style={{ padding:'16px 20px', borderBottom:'1px solid #f1f5f9', fontWeight:700, fontSize:'14px', color:'#0f172a' }}>
                    Notifications
                  </div>
                  {NOTIFICATIONS.map((n, i) => (
                    <div key={i} style={{ padding:'12px 20px', borderBottom:'1px solid #f8fafc', display:'flex', gap:'10px', alignItems:'flex-start' }}>
                      <span style={{ color: NOTIF_COLOR[n.type], fontSize:'18px', flexShrink:0 }}>
                        {n.type === 'success' ? '✅' : n.type === 'warning' ? '⚠️' : n.type === 'error' ? '🔴' : 'ℹ️'}
                      </span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:'13px', color:'#374151', fontWeight:500 }}>{n.text}</div>
                        <div style={{ fontSize:'11px', color:'#9ca3af', marginTop:'2px' }}>{n.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Avatar */}
            <div style={{ position:'relative' }}>
              <button onClick={() => { setShowUserMenu(m => !m); setShowNotifications(false); }}
                style={{ display:'flex', alignItems:'center', gap:'8px', background:'none', border:'none', cursor:'pointer', padding:'4px' }}>
                <div style={{
                  width:'36px', height:'36px', borderRadius:'50%', background:'#3b82f6',
                  display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, color:'#fff', fontSize:'14px'
                }}>
                  {adminUser?.avatar_initials || adminUser?.name?.charAt(0) || 'A'}
                </div>
                <div style={{ textAlign:'left' }}>
                  <div style={{ fontSize:'13px', fontWeight:700, color:'#0f172a' }}>{adminUser?.name?.split(' ')[0]}</div>
                  <div style={{
                    fontSize:'10px', fontWeight:700, color: ROLE_COLOR[adminUser?.role] || '#6b7280',
                    textTransform:'uppercase', letterSpacing:'0.5px'
                  }}>
                    {ROLE_LABEL[adminUser?.role] || 'Admin'}
                  </div>
                </div>
                <span style={{ color:'#9ca3af', fontSize:'12px' }}>▾</span>
              </button>
              {showUserMenu && (
                <div style={{
                  position:'absolute', right:0, top:'calc(100% + 8px)', width:'200px',
                  background:'#fff', border:'1px solid #e5e7eb', borderRadius:'12px',
                  boxShadow:'0 10px 30px rgba(0,0,0,0.1)', overflow:'hidden', zIndex:200
                }}>
                  {[
                    { icon:'👤', label:'My Profile' },
                    { icon:'🔑', label:'Change Password' },
                    { icon:'📋', label:'Activity Log', to:'/admin/logs' },
                    { icon:'─────', label: null },
                    { icon:'🚪', label:'Logout', action: handleLogout, danger: true },
                  ].map((item, i) => item.label === null ? (
                    <div key={i} style={{ height:'1px', background:'#f1f5f9', margin:'4px 0' }} />
                  ) : (
                    <button key={i}
                      onClick={() => { if (item.action) item.action(); if (item.to) { navigate(item.to); setShowUserMenu(false); } }}
                      style={{
                        width:'100%', padding:'10px 16px', background:'none', border:'none', cursor:'pointer',
                        display:'flex', alignItems:'center', gap:'10px', fontSize:'13px',
                        color: item.danger ? '#ef4444' : '#374151', fontWeight:500, textAlign:'left'
                      }}
                    >
                      {item.icon} {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ── PAGE CONTENT ───────────────────────────── */}
        <main className="admin-content" style={{ flex:1, overflowY:'auto', padding:'0' }}>
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route index element={<AdminDashboard />} />
              <Route path="bookings"         element={<AdminBookings type="all" />} />
              <Route path="bookings/bus"     element={<AdminBookings type="bus" />} />
              <Route path="bookings/train"   element={<AdminBookings type="train" />} />
              <Route path="bookings/flight"  element={<AdminBookings type="flight" />} />
              <Route path="bookings/hotel"   element={<AdminBookings type="hotel" />} />
              <Route path="bookings/package" element={<AdminBookings type="package" />} />
              <Route path="customers"        element={<AdminCustomers />} />
              <Route path="customers/:id"    element={<AdminCustomers />} />
              <Route path="finance"          element={<AdminRevenue />} />
              <Route path="offers"           element={<AdminOffers />} />
              <Route path="support"          element={<AdminSupport />} />
              <Route path="settings"         element={<AdminSettings />} />
              <Route path="logs"             element={<AdminLogs />} />
              <Route path="website"          element={<AdminWebsite />} />
              <Route path="analytics"        element={<AdminAnalytics />} />
              <Route path="*"                element={<Navigate to="/admin" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      {/* Close dropdowns on outside click */}
      {(showUserMenu || showNotifications) && (
        <div onClick={() => { setShowUserMenu(false); setShowNotifications(false); }}
          style={{ position:'fixed', inset:0, zIndex:150 }} />
      )}
    </div>
  );
}
