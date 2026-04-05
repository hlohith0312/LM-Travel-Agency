import { useState } from 'react'
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaPaperPlane } from 'react-icons/fa'
import toast from 'react-hot-toast'

export default function Contact() {
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      toast.success('Your message has been sent. We will get back to you shortly!')
      e.target.reset()
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-black text-dark mb-4">Get in <span className="text-primary">Touch</span></h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">Have a question about a booking, need help planning a trip, or just want to say hi? Our 24/7 support team is here for you.</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Details sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="card p-8 bg-gradient-to-br from-primary to-blue-700 text-white shadow-xl shadow-blue-500/20 border-0 h-full flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-black mb-8 border-b border-white/20 pb-4">Contact Info</h3>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-lg">
                      <FaMapMarkerAlt />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-1">Head Office</h4>
                      <p className="text-blue-100 text-sm leading-relaxed">LM Travel Tower, Block C<br />Cyber Hub, DLF Phase 2<br />Gurugram, HR 122002</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-lg">
                      <FaPhoneAlt />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-0.5">Phone</h4>
                      <p className="text-blue-100 text-sm">1800-LM-TRAVEL</p>
                      <p className="text-blue-100 text-sm">+91 98765 43210</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-lg">
                      <FaEnvelope />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-0.5">Email</h4>
                      <p className="text-blue-100 text-sm">support@lmtravel.com</p>
                      <p className="text-blue-100 text-sm">bookings@lmtravel.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-2">
            <div className="card p-8 md:p-10 border border-gray-100 shadow-xl bg-white h-full">
              <h3 className="text-2xl font-black text-dark mb-6">Send a Message</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
                    <input required className="input-field bg-gray-50 focus:bg-white border-gray-200" placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                    <input required type="email" className="input-field bg-gray-50 focus:bg-white border-gray-200" placeholder="john@example.com" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Booking ID / subject (Optional)</label>
                  <input className="input-field bg-gray-50 focus:bg-white border-gray-200" placeholder="LMT2026..." />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                  <textarea required className="input-field bg-gray-50 focus:bg-white border-gray-200 min-h-[150px] resize-y py-3" placeholder="How can we help you today?"></textarea>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={loading} className="btn-primary px-10 py-4 text-lg font-bold shadow-lg flex items-center gap-2">
                    {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <FaPaperPlane />}
                    Send Message
                  </button>
                </div>
              </form>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
