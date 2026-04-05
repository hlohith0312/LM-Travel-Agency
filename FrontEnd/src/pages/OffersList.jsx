import { useState } from 'react'
import { FaTag, FaPlane, FaHotel, FaCreditCard, FaCopy, FaCheckCircle } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const OFFERS = [
  {
    id: 1,
    title: 'Flat 15% OFF on Domestic Flights',
    code: 'LMAIR15',
    type: 'flight',
    icon: <FaPlane className="text-white text-2xl" />,
    color: 'from-blue-500 to-cyan-500',
    validTill: '31 Aug 2026',
    desc: 'Get flat 15% instant discount up to ₹1,500 on all domestic flights. Valid once per user.'
  },
  {
    id: 2,
    title: 'Up to 30% OFF on Luxury Hotels',
    code: 'LMSTAY30',
    type: 'hotel',
    icon: <FaHotel className="text-white text-2xl" />,
    color: 'from-orange-500 to-red-500',
    validTill: '15 Sep 2026',
    desc: 'Book a 4-star or 5-star property and enjoy a massive 30% discount on your stay.'
  },
  {
    id: 3,
    title: 'Extra 10% Cashback on Credit Cards',
    code: 'LMCARD10',
    type: 'bank',
    icon: <FaCreditCard className="text-white text-2xl" />,
    color: 'from-purple-500 to-indigo-500',
    validTill: '30 Sep 2026',
    desc: 'Pay using HDFC or SBI Credit Cards to get an additional 10% cashback up to ₹5,000.'
  },
  {
    id: 4,
    title: 'First Trip Special: ₹1,000 Wallet Cash',
    code: 'LMFIRST',
    type: 'package',
    icon: <FaTag className="text-white text-2xl" />,
    color: 'from-green-500 to-emerald-500',
    validTill: 'No Expiry',
    desc: 'Sign up and make your first holiday package booking to instantly get ₹1,000 in your LM Wallet.'
  }
]

export default function OffersList() {
  const [copied, setCopied] = useState(null)

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code)
    setCopied(code)
    toast.success('Coupon code copied!')
    setTimeout(() => setCopied(null), 3000)
  }

  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-black text-dark mb-4 drop-shadow-sm">Exclusive <span className="text-primary">Travel Offers</span></h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">Save big on your next adventure with our curated deals, bank bank discounts, and limited-time promocodes.</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {OFFERS.map(offer => (
            <div key={offer.id} className="card p-0 flex flex-col sm:flex-row overflow-hidden border border-gray-100 group hover:shadow-xl hover:border-gray-200 transition-all duration-300">
              
              {/* Graphic Side */}
              <div className={`sm:w-1/3 bg-gradient-to-br ${offer.color} p-6 flex flex-col items-center justify-center text-center`}>
                <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/30 shadow-inner">
                  {offer.icon}
                </div>
                <div className="bg-white/20 px-3 py-1 rounded text-white text-xs font-bold uppercase tracking-widest backdrop-blur-sm">
                  {offer.type}
                </div>
              </div>

              {/* Details Side */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-dark mb-2 leading-tight group-hover:text-primary transition-colors">{offer.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-2">{offer.desc}</p>
                </div>
                
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Promo Code</span>
                      <div className="font-mono font-black text-lg text-dark tracking-wide bg-gray-100 px-3 py-1 rounded border border-gray-200 border-dashed">
                        {offer.code}
                      </div>
                    </div>
                    <button 
                      onClick={() => handleCopy(offer.code)}
                      className={`h-10 px-4 rounded-lg font-bold flex items-center gap-2 transition-colors ${copied === offer.code ? 'bg-green-100 text-green-700' : 'bg-primary text-white hover:bg-blue-700'}`}
                    >
                      {copied === offer.code ? <><FaCheckCircle /> Copied</> : <><FaCopy /> Copy</>}
                    </button>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-500 pt-3 border-t border-gray-100">
                    <span>Valid till: <span className="text-dark">{offer.validTill}</span></span>
                    <Link to={offer.type === 'flight' ? '/flights' : offer.type === 'hotel' ? '/hotels' : '/packages'} className="text-primary hover:underline">
                      Redeem Now →
                    </Link>
                  </div>
                </div>
              </div>
              
            </div>
          ))}
        </div>
        
        {/* Banner */}
        <div className="mt-12 bg-gradient-to-r from-gray-900 to-indigo-900 rounded-2xl p-8 md:p-12 text-center text-white shadow-2xl relative overflow-hidden">
          <FaCreditCard className="absolute -right-10 -bottom-10 text-white/5 text-9xl transform -rotate-12" />
          <h2 className="text-3xl font-black mb-3 relative z-10">Get the Standard Chartered Travel Card</h2>
          <p className="text-gray-300 max-w-2xl mx-auto mb-6 relative z-10">Zero forex markup, 4 free lounge accesses per quarter, and 5% unlimited cashback on LM Travel Agency bookings.</p>
          <button className="bg-yellow-400 hover:bg-yellow-500 text-dark font-black px-8 py-3 rounded-full transition-transform hover:scale-105 active:scale-95 relative z-10 shadow-lg shadow-yellow-500/30">
            Apply Now
          </button>
        </div>
      </div>
    </div>
  )
}
