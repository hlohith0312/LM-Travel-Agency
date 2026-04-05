import { useState, useEffect } from 'react';
import adminApi from '../../utils/adminApi';


function CouponModal({ coupon, onClose, onSave }) {
  const [form, setForm] = useState(coupon || { code:'', discount_type:'percentage', value:'', max_discount:'', type:'any', single_use:false, active:true });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background:'#fff', borderRadius:'16px', width:'100%', maxWidth:'520px', overflow:'hidden' }}>
        <div style={{ padding:'22px 28px', borderBottom:'1px solid #f1f5f9', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <h3 style={{ margin:0, fontSize:'16px', fontWeight:800, color:'#0f172a' }}>{coupon ? 'Edit Coupon' : 'Create New Coupon'}</h3>
          <button onClick={onClose} style={{ background:'#f1f5f9', border:'none', borderRadius:'8px', padding:'7px 12px', cursor:'pointer', fontSize:'16px' }}>✕</button>
        </div>
        <div style={{ padding:'24px 28px' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px' }}>
            {[
              { label:'Coupon Code', key:'code', placeholder:'e.g. SUMMER25' },
              { label:'Discount Value', key:'value', type:'number', placeholder: form.discount_type === 'percentage' ? 'e.g. 25' : 'e.g. 500' },
              { label:'Max Discount (₹)', key:'max_discount', type:'number', placeholder:'e.g. 1000' },
            ].map(f => (
              <div key={f.key} style={{ gridColumn: f.key === 'code' ? 'span 2' : '' }}>
                <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.5px' }}>{f.label}</label>
                <input type={f.type || 'text'} value={form[f.key] || ''} onChange={e => set(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', boxSizing:'border-box', textTransform: f.key === 'code' ? 'uppercase' : 'none' }} />
              </div>
            ))}
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'6px', textTransform:'uppercase' }}>Discount Type</label>
              <select value={form.discount_type} onChange={e => set('discount_type', e.target.value)}
                style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', background:'#fff' }}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:'12px', fontWeight:700, color:'#374151', marginBottom:'6px', textTransform:'uppercase' }}>Applicable On</label>
              <select value={form.type} onChange={e => set('type', e.target.value)}
                style={{ width:'100%', padding:'10px 14px', border:'1.5px solid #e5e7eb', borderRadius:'8px', fontSize:'13px', outline:'none', background:'#fff' }}>
                <option value="any">All Bookings</option>
                <option value="flight">Flights Only</option>
                <option value="hotel">Hotels Only</option>
                <option value="bus">Bus Only</option>
                <option value="train">Train Only</option>
                <option value="package">Packages Only</option>
              </select>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', gridColumn:'span 2' }}>
              <label style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', color:'#374151', cursor:'pointer', fontWeight:600 }}>
                <input type="checkbox" checked={form.single_use} onChange={e => set('single_use', e.target.checked)} style={{ width:'16px', height:'16px', accentColor:'#3b82f6' }} />
                Single use per user
              </label>
              <label style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'13px', color:'#374151', cursor:'pointer', fontWeight:600 }}>
                <input type="checkbox" checked={form.active} onChange={e => set('active', e.target.checked)} style={{ width:'16px', height:'16px', accentColor:'#3b82f6' }} />
                Active
              </label>
            </div>
          </div>
          <button onClick={() => onSave(form)} style={{ marginTop:'20px', width:'100%', padding:'12px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'14px', fontWeight:700, cursor:'pointer' }}>
            {coupon ? '✏️ Update Coupon' : '+ Create Coupon'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminOffers() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await adminApi.get('/admin/coupons');
      if (Array.isArray(res.data)) setCoupons(res.data);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleSave = async (form) => {
    try {
      if (editCoupon) {
        await adminApi.put(`/admin/coupons/${editCoupon._id}`, form);
      } else {
        await adminApi.post('/admin/coupons', form);
      }
      setShowModal(false); setEditCoupon(null); fetchCoupons();
    } catch (_) {}
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this coupon?')) return;
    try {
      await adminApi.delete(`/admin/coupons/${id}`);
      fetchCoupons();
    } catch (_) {}
  };

  return (
    <div style={{ padding:'28px 32px', fontFamily:"'Inter', sans-serif" }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' }}>
        <div>
          <h1 style={{ fontSize:'22px', fontWeight:800, color:'#0f172a', margin:0 }}>📣 Offers & Coupons</h1>
          <p style={{ color:'#94a3b8', fontSize:'14px', margin:'4px 0 0' }}>{coupons.length} active promotion codes</p>
        </div>
        <button onClick={() => { setEditCoupon(null); setShowModal(true); }}
          style={{ padding:'10px 20px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:'10px', fontSize:'14px', fontWeight:700, cursor:'pointer', display:'flex', alignItems:'center', gap:'6px' }}>
          + Create Coupon
        </button>
      </div>

      <div style={{ background:'#fff', borderRadius:'14px', border:'1px solid #f1f5f9', overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              {['Code','Discount','Applies To','Single Use','Status','Actions'].map(h => (
                <th key={h} style={{ padding:'13px 20px', fontSize:'11px', fontWeight:700, color:'#94a3b8', textAlign:'left', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>⏳ Loading...</td></tr>
            ) : coupons.length === 0 ? (
              <tr><td colSpan={6} style={{ padding:'40px', textAlign:'center', color:'#94a3b8' }}>No coupons found. Create one!</td></tr>
            ) : coupons.map((c, i) => (
              <tr key={i} style={{ borderTop:'1px solid #f8fafc' }} onMouseEnter={e => e.currentTarget.style.background='#f8fafc'} onMouseLeave={e => e.currentTarget.style.background='#fff'}>
                <td style={{ padding:'16px 20px' }}>
                  <code style={{ background:'#f1f5f9', color:'#1e40af', padding:'4px 10px', borderRadius:'6px', fontWeight:800, fontSize:'13px', letterSpacing:'1px', border:'1px dashed #bfdbfe' }}>{c.code}</code>
                </td>
                <td style={{ padding:'16px 20px', fontSize:'14px', fontWeight:700, color:'#0f172a' }}>
                  {c.discount_type === 'percentage' ? `${c.value}% OFF` : `₹${c.value} FLAT`}
                  {c.max_discount > 0 && <span style={{ fontSize:'11px', color:'#94a3b8', fontWeight:400, marginLeft:'6px' }}>max ₹{c.max_discount}</span>}
                </td>
                <td style={{ padding:'16px 20px' }}>
                  <span style={{ padding:'4px 10px', borderRadius:'6px', background:'#eff6ff', color:'#3b82f6', fontSize:'12px', fontWeight:700, textTransform:'capitalize' }}>{c.type}</span>
                </td>
                <td style={{ padding:'16px 20px' }}>
                  <span style={{ padding:'4px 10px', borderRadius:'6px', fontSize:'11px', fontWeight:700,
                    background: c.single_use ? '#fef2f2' : '#f0fdf4', color: c.single_use ? '#b91c1c' : '#15803d' }}>
                    {c.single_use ? 'Yes – One time' : 'No – Multi use'}
                  </span>
                </td>
                <td style={{ padding:'16px 20px' }}>
                  <span style={{ padding:'4px 10px', borderRadius:'6px', fontSize:'11px', fontWeight:700,
                    background: c.active ? '#dcfce7' : '#f1f5f9', color: c.active ? '#15803d' : '#6b7280' }}>
                    {c.active ? '✅ Active' : '⏸ Inactive'}
                  </span>
                </td>
                <td style={{ padding:'16px 20px' }}>
                  <div style={{ display:'flex', gap:'8px' }}>
                    <button onClick={() => { setEditCoupon(c); setShowModal(true); }}
                      style={{ padding:'6px 14px', background:'#eff6ff', color:'#3b82f6', border:'none', borderRadius:'7px', fontSize:'12px', fontWeight:700, cursor:'pointer' }}>✏️ Edit</button>
                    <button onClick={() => handleDelete(c._id)}
                      style={{ padding:'6px 14px', background:'#fef2f2', color:'#ef4444', border:'none', borderRadius:'7px', fontSize:'12px', fontWeight:700, cursor:'pointer' }}>🗑 Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <CouponModal coupon={editCoupon} onClose={() => { setShowModal(false); setEditCoupon(null); }} onSave={handleSave} />
      )}
    </div>
  );
}
