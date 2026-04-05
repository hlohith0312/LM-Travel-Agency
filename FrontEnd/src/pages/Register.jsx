import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FaEnvelope, FaLock, FaEye, FaEyeSlash, FaUser, FaPhone, FaCheckCircle } from 'react-icons/fa'
import toast from 'react-hot-toast'

const PERKS = [
  '✈️ Exclusive member-only flight deals',
  '🏆 Earn loyalty points on every booking',
  '🤖 Free AI trip planner access',
  '🔔 Real-time booking & PNR alerts',
  '💳 Wallet & cashback rewards',
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [agreed, setAgreed] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    if (!form.name.trim() || form.name.trim().length < 2) return 'Enter a valid full name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Enter a valid email'
    if (!/^[6-9]\d{9}$/.test(form.phone)) return 'Enter a valid 10-digit Indian mobile number'
    if (form.password.length < 8) return 'Password must be at least 8 characters'
    if (!/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/.test(form.password)) return 'Password must contain uppercase, lowercase, and a number'
    if (form.password !== form.confirm) return 'Passwords do not match'
    if (!agreed) return 'Please accept the terms and conditions'
    return null
  }

  const getStrength = () => {
    const p = form.password
    if (!p) return 0
    let score = 0
    if (p.length >= 8) score++
    if (/[A-Z]/.test(p)) score++
    if (/[a-z]/.test(p)) score++
    if (/\d/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    return score
  }

  const strength = getStrength()
  const strengthLabel = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]
  const strengthColor = ['', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'][strength]

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) return toast.error(err)
    setLoading(true)
    try {
      await register(form.name.trim(), form.email.trim(), form.phone.trim(), form.password)
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-2/5 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900&q=80"
          alt="Travel"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-accent/90 to-primary/80" />
        <div className="relative z-10 flex flex-col justify-center px-10 text-white">
          <Link to="/" className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-primary font-black text-xl">LM</div>
            <div>
              <div className="font-bold text-xl">LM Travel Agency</div>
              <div className="text-green-200 text-sm">Explore India, Your Way</div>
            </div>
          </Link>
          <h2 className="text-3xl font-black mb-3 leading-tight">Join 1 Crore+<br />Happy Travelers! 🎉</h2>
          <p className="text-green-100 text-sm mb-8">Create your free account and unlock all travel benefits.</p>
          <div className="space-y-3">
            {PERKS.map(p => (
              <div key={p} className="flex items-center gap-2 text-sm">
                <FaCheckCircle className="text-green-300 flex-shrink-0" />
                <span>{p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-light overflow-y-auto">
        <div className="w-full max-w-md">
          <Link to="/" className="flex items-center gap-2 mb-6 lg:hidden">
            <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-black text-sm">LM</div>
            <div className="font-bold text-primary">LM Travel Agency</div>
          </Link>

          <div className="bg-white rounded-2xl shadow-card p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-black text-dark">Create Account</h1>
              <p className="text-gray-500 text-sm mt-1">It's free and takes less than 2 minutes</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <FaUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    className="input-field pl-10"
                    placeholder="Rahul Sharma"
                    value={form.name}
                    onChange={set('name')}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <FaEnvelope className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    className="input-field pl-10"
                    placeholder="rahul@example.com"
                    value={form.email}
                    onChange={set('email')}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Mobile Number</label>
                <div className="relative flex">
                  <div className="flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-sm text-gray-600 font-medium">
                    🇮🇳 +91
                  </div>
                  <div className="relative flex-1">
                    <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel"
                      className="input-field pl-9 rounded-l-none"
                      placeholder="9876543210"
                      value={form.phone}
                      onChange={set('phone')}
                      maxLength={10}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field pl-10 pr-10"
                    placeholder="Min. 8 chars with A-Z, a-z, 0-9"
                    value={form.password}
                    onChange={set('password')}
                    autoComplete="new-password"
                    required
                  />
                  <button type="button" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" onClick={() => setShowPass(!showPass)}>
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {/* Strength bar */}
                {form.password && (
                  <div className="mt-1.5">
                    <div className="flex gap-1 mb-0.5">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColor : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${strength >= 4 ? 'text-green-500' : strength >= 3 ? 'text-blue-500' : 'text-red-500'}`}>{strengthLabel}</p>
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <FaLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="password"
                    className={`input-field pl-10 ${form.confirm && form.confirm !== form.password ? 'border-red-400 focus:ring-red-300' : ''}`}
                    placeholder="Re-enter password"
                    value={form.confirm}
                    onChange={set('confirm')}
                    required
                  />
                  {form.confirm && form.confirm === form.password && (
                    <FaCheckCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 text-green-500" />
                  )}
                </div>
                {form.confirm && form.confirm !== form.password && (
                  <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Terms */}
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input type="checkbox" className="mt-0.5 accent-primary" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                <span className="text-xs text-gray-500">
                  I agree to the{' '}
                  <Link to="/about" className="text-primary hover:underline">Terms &amp; Conditions</Link>
                  {' '}and{' '}
                  <Link to="/about" className="text-primary hover:underline">Privacy Policy</Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-base"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : '🚀 Create Free Account'}
              </button>
            </form>

            <div className="text-center mt-5">
              <span className="text-sm text-gray-500">Already have an account? </span>
              <Link to="/login" className="text-primary text-sm font-semibold hover:underline">Sign In</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
