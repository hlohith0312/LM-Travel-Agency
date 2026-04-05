import { useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminSettings() {
  const { adminUser } = useAdminAuth();
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState('general');

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2500); };

  const inputStyle = { width:'100%', padding:'10px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', boxSizing:'border-box', marginTop:'6px' };
  const labelStyle = { fontSize:'12px', fontWeight:700, color:'#374151', textTransform:'uppercase', letterSpacing:'0.5px' };

  const TABS = ['general','commission','notifications','payment','team'];
  const TAB_LABELS = { general:'General', commission:'Commission', notifications:'Notifications', payment:'Payment', team:'Team' };

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <div style={{ marginBottom:'24px' }}>
        <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>⚙️ Settings</h1>
        <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>Manage agency configuration and preferences</p>
      </div>

      {saved && (
        <div style={{ padding:'12px 18px', background:'#dcfce7', borderRadius:'10px', border:'1px solid #bbf7d0', color:'#166534', fontSize:'13px', fontWeight:600, marginBottom:'18px', display:'flex', alignItems:'center', gap:'8px' }}>
          ✅ Settings saved successfully
        </div>
      )}

      <div style={{ display:'flex', gap:'24px' }}>
        {/* Tab sidebar */}
        <div style={{ width:'200px', flexShrink:0 }}>
          <div style={{ background:'#fff', borderRadius:'12px', padding:'8px', border:'1px solid #f1f5f9' }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)} style={{
                width:'100%', padding:'10px 14px', background: tab === t ? '#eff6ff' : 'transparent',
                border:'none', borderRadius:'8px', fontSize:'13px', fontWeight: tab === t ? 700 : 500,
                color: tab === t ? '#3b82f6' : '#374151', cursor:'pointer', textAlign:'left', display:'flex', alignItems:'center', gap:'8px'
              }}>
                {tab === t ? '▶' : '·'} {TAB_LABELS[t]}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div style={{ flex:1 }}>
          <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', padding:'28px', boxShadow:'0 1px 6px rgba(0,0,0,0.04)' }}>

            {/* General */}
            {tab === 'general' && (
              <div>
                <h2 style={{ fontSize:'16px', fontWeight:800, color:'#0f172a', margin:'0 0 24px' }}>General Settings</h2>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
                  {[
                    { label:'Agency Name', def:'LM Travel Agency' },
                    { label:'Business Email', def:'info@lmtravel.com' },
                    { label:'Support Phone', def:'+91 1800 123 4567' },
                    { label:'GST Number', def:'27AABCU9603R1ZN' },
                    { label:'City', def:'Mumbai' },
                    { label:'Country', def:'India' },
                  ].map(f => (
                    <div key={f.label}>
                      <label style={labelStyle}>{f.label}</label>
                      <input defaultValue={f.def} style={inputStyle} />
                    </div>
                  ))}
                  <div style={{ gridColumn:'span 2' }}>
                    <label style={labelStyle}>Business Address</label>
                    <textarea rows={2} defaultValue="1st Floor, Travel House, Andheri West, Mumbai - 400058" style={{ ...inputStyle, resize:'vertical' }} />
                  </div>
                </div>
              </div>
            )}

            {/* Commission */}
            {tab === 'commission' && (
              <div>
                <h2 style={{ fontSize:'16px', fontWeight:800, color:'#0f172a', margin:'0 0 8px' }}>Commission Rates</h2>
                <p style={{ fontSize:'13px', color:'#94a3b8', margin:'0 0 24px' }}>Commission earned per booking category (percentage of total booking value)</p>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
                  {[
                    { label:'✈️ Flights', def:'6' },
                    { label:'🏨 Hotels', def:'12' },
                    { label:'🚌 Bus', def:'10' },
                    { label:'🚂 Train', def:'8' },
                    { label:'🎒 Packages', def:'10' },
                  ].map(f => (
                    <div key={f.label}>
                      <label style={labelStyle}>{f.label} Commission %</label>
                      <div style={{ position:'relative' }}>
                        <input type="number" defaultValue={f.def} min="0" max="100" style={{ ...inputStyle, paddingRight:'30px' }} />
                        <span style={{ position:'absolute', right:'12px', top:'50%', transform:'translateY(-50%)', color:'#94a3b8', fontSize:'14px' }}>%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Notifications */}
            {tab === 'notifications' && (
              <div>
                <h2 style={{ fontSize:'16px', fontWeight:800, color:'#0f172a', margin:'0 0 24px' }}>Notification Preferences</h2>
                <div style={{ display:'flex', flexDirection:'column', gap:'18px' }}>
                  {[
                    { label:'New booking alert', sub:'Get notified when a new booking is confirmed', def:true },
                    { label:'Cancellation alert', sub:'Alert when customer cancels a booking', def:true },
                    { label:'Payment failure alert', sub:'Alert when a payment fails during checkout', def:true },
                    { label:'New customer registration', sub:'Get notified on every new signup', def:false },
                    { label:'Refund processing reminder', sub:'Daily reminder for pending refunds', def:true },
                    { label:'Support ticket assigned', sub:'Alert when a ticket is assigned to you', def:true },
                    { label:'Weekly revenue report', sub:'Auto-send weekly report every Monday', def:false },
                  ].map(n => (
                    <div key={n.label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 16px', background:'#f8fafc', borderRadius:'10px' }}>
                      <div>
                        <div style={{ fontSize:'14px', fontWeight:600, color:'#0f172a' }}>{n.label}</div>
                        <div style={{ fontSize:'12px', color:'#94a3b8', marginTop:'2px' }}>{n.sub}</div>
                      </div>
                      <label style={{ position:'relative', display:'inline-block', width:'46px', height:'24px', cursor:'pointer' }}>
                        <input type="checkbox" defaultChecked={n.def} style={{ display:'none' }} />
                        <span style={{ position:'absolute', inset:0, background: n.def ? '#3b82f6' : '#e5e7eb', borderRadius:'12px', transition:'0.2s' }}>
                          <span style={{ position:'absolute', top:'3px', left: n.def ? '24px' : '3px', width:'18px', height:'18px', background:'#fff', borderRadius:'50%', transition:'0.2s' }} />
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Payment */}
            {tab === 'payment' && (
              <div>
                <h2 style={{ fontSize:'16px', fontWeight:800, color:'#0f172a', margin:'0 0 24px' }}>Payment Gateway Settings</h2>
                <div style={{ padding:'14px 18px', background:'#fef9c3', borderRadius:'10px', border:'1px solid #fde68a', marginBottom:'24px', fontSize:'13px', color:'#854d0e', fontWeight:600 }}>
                  ⚠️ Changes to payment settings require technical review. Contact IT before modifying.
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'20px' }}>
                  {[
                    { label:'Razorpay Key ID', def:'rzp_live_xxxxxxxxxxxxxxxx', type:'text' },
                    { label:'Razorpay Secret', def:'••••••••••••••••••••', type:'password' },
                    { label:'UPI Handle (Admin)', def:'lmtravel@hdfcbank', type:'text' },
                    { label:'Webhook Secret', def:'••••••••••••••••••••', type:'password' },
                  ].map(f => (
                    <div key={f.label}>
                      <label style={labelStyle}>{f.label}</label>
                      <input type={f.type} defaultValue={f.def} style={inputStyle} />
                    </div>
                  ))}
                  <div>
                    <label style={labelStyle}>Accepted Payment Methods</label>
                    <div style={{ marginTop:'8px', display:'flex', gap:'10px', flexWrap:'wrap' }}>
                      {['💳 Credit Card','🏦 Net Banking','📱 UPI','🔵 Wallets','📬 EMI'].map(m => (
                        <label key={m} style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'13px', cursor:'pointer', fontWeight:500 }}>
                          <input type="checkbox" defaultChecked={true} style={{ accentColor:'#3b82f6' }} /> {m}
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Team */}
            {tab === 'team' && (
              <div>
                <h2 style={{ fontSize:'16px', fontWeight:800, color:'#0f172a', margin:'0 0 8px' }}>Admin Team</h2>
                <p style={{ fontSize:'13px', color:'#94a3b8', margin:'0 0 24px' }}>Manage team members who have access to this panel</p>
                <div style={{ display:'flex', flexDirection:'column', gap:'12px' }}>
                  {[
                    { name:'Rajesh Kumar',    email:'super@lmtravel.com',   role:'Super Admin', color:'#7c3aed' },
                    { name:'Meera Singh',     email:'ops@lmtravel.com',     role:'Operations',  color:'#2563eb' },
                    { name:'Aryan Gupta',     email:'finance@lmtravel.com', role:'Finance',     color:'#059669' },
                    { name:'Priya Sharma',    email:'support@lmtravel.com', role:'Support',     color:'#d97706' },
                  ].map((m, i) => (
                    <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'14px 18px', background:'#f8fafc', borderRadius:'10px', border:'1px solid #f1f5f9' }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                        <div style={{ width:'38px', height:'38px', borderRadius:'50%', background:m.color, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:'14px' }}>
                          {m.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize:'14px', fontWeight:700, color:'#0f172a' }}>{m.name}</div>
                          <div style={{ fontSize:'12px', color:'#94a3b8' }}>{m.email}</div>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:'10px', alignItems:'center' }}>
                        <span style={{ padding:'4px 10px', borderRadius:'6px', background:m.color+'22', color:m.color, fontSize:'11px', fontWeight:700 }}>{m.role}</span>
                        {m.email !== adminUser?.email && (
                          <button style={{ padding:'5px 12px', background:'#fef2f2', color:'#ef4444', border:'none', borderRadius:'7px', fontSize:'11px', fontWeight:700, cursor:'pointer' }}>Remove</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <button style={{ marginTop:'18px', padding:'10px 18px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'13px', fontWeight:700, cursor:'pointer' }}>+ Invite Team Member</button>
              </div>
            )}

            <div style={{ marginTop:'28px', paddingTop:'20px', borderTop:'1px solid #f1f5f9', display:'flex', gap:'12px' }}>
              <button onClick={handleSave} style={{ padding:'11px 28px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'14px', fontWeight:700, cursor:'pointer' }}>
                💾 Save Changes
              </button>
              <button style={{ padding:'11px 20px', background:'#fff', color:'#374151', border:'1.5px solid #e5e7eb', borderRadius:'10px', fontSize:'14px', fontWeight:600, cursor:'pointer' }}>
                Discard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
