import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { FaUser, FaEnvelope, FaPhone, FaCalendarAlt, FaVenusMars, FaCoins, FaCamera } from 'react-icons/fa'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: '',
    dob: '',
    avatar: ''
  })
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        gender: user.gender || '',
        dob: user.dob ? user.dob.split('T')[0] : '',
        avatar: user.avatar || ''
      })
      setPreview(user.avatar || null)
    }
  }, [user])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
        setFormData(prev => ({ ...prev, avatar: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.put('/auth/profile', formData)
      toast.success("Profile updated successfully!");
      login(localStorage.getItem('lmt_token'), res.data.user);
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Header */}
        <div className="card p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-primary to-accent"></div>
          
          <div className="relative pt-16 flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
            <div className="relative group cursor-pointer">
              <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-white">
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <div className="w-full h-full bg-blue-50 text-primary flex items-center justify-center text-4xl font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full text-white flex items-center justify-center cursor-pointer shadow-md group-hover:scale-110 transition-transform">
                <FaCamera className="text-sm" />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>
            
            <div className="flex-1 mt-10 md:mt-24">
              <h1 className="text-3xl font-black text-dark leading-tight">{user.name}</h1>
              <p className="text-gray-500 font-medium -mt-1">{user.email}</p>
              
              <div className="flex flex-wrap gap-4 mt-4 justify-center md:justify-start">
                <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-2 rounded-xl flex items-center gap-2">
                  <FaCoins className="text-yellow-500" />
                  <span className="font-bold">{user.loyalty_points || 0}</span> LM Points
                </div>
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-2 rounded-xl flex items-center gap-2">
                  <span className="font-bold uppercase tracking-wider text-xs">Member Since</span>
                  {new Date(user.created_at).getFullYear()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Form */}
        <div className="card p-6 md:p-8">
          <h2 className="text-xl font-bold mb-6 text-dark border-b border-gray-100 pb-4">Personal Information</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><FaUser className="text-gray-400" /> Full Name</label>
                <input required className="input-field bg-gray-50 focus:bg-white" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><FaEnvelope className="text-gray-400" /> Email <span className="text-xs text-gray-400 font-normal">(Non-editable)</span></label>
                <input type="email" readOnly className="input-field bg-gray-100 cursor-not-allowed opacity-70" value={user.email} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><FaPhone className="text-gray-400" /> Mobile Number</label>
                <input type="tel" required className="input-field bg-gray-50 focus:bg-white" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><FaCalendarAlt className="text-gray-400" /> Date of Birth</label>
                <input type="date" className="input-field bg-gray-50 focus:bg-white" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} max={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0]} />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><FaVenusMars className="text-gray-400" /> Gender</label>
                <select className="input-field bg-gray-50 focus:bg-white" value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

            </div>

            <div className="pt-6 border-t border-gray-100 flex justify-end">
              <button type="submit" disabled={loading || JSON.stringify(formData) === JSON.stringify({ name: user.name||'', phone: user.phone||'', gender: user.gender||'', dob: user.dob?user.dob.split('T')[0]:'', avatar: user.avatar||'' })} className="btn-primary px-8 py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  )
}
