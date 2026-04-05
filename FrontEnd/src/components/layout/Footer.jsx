import { Link } from 'react-router-dom'
import {
  FaPlane, FaHotel, FaBoxOpen, FaTrain, FaBus, FaMapMarkedAlt,
  FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaWhatsapp,
  FaPhone, FaEnvelope, FaMapMarkerAlt, FaShieldAlt, FaCreditCard,
} from 'react-icons/fa'
import { SiGooglepay, SiPhonepe, SiPaytm } from 'react-icons/si'

const links = {
  services: [
    { label: 'Flights', to: '/flights', icon: FaPlane },
    { label: 'Hotels', to: '/hotels', icon: FaHotel },
    { label: 'Holiday Packages', to: '/packages', icon: FaBoxOpen },
    { label: 'Train Tickets', to: '/trains', icon: FaTrain },
    { label: 'Bus Tickets', to: '/buses', icon: FaBus },
    { label: 'Destinations', to: '/destinations', icon: FaMapMarkedAlt },
  ],
  company: [
    { label: 'About Us', to: '/about' },
    { label: 'Careers', to: '/about' },
    { label: 'Press & Media', to: '/about' },
    { label: 'Partner With Us', to: '/contact' },
    { label: 'Investor Relations', to: '/about' },
  ],
  support: [
    { label: 'Contact Us', to: '/contact' },
    { label: 'My Bookings', to: '/my-bookings' },
    { label: 'Cancel / Refund', to: '/my-bookings' },
    { label: 'Travel Insurance', to: '/offers' },
    { label: 'Terms & Conditions', to: '/about' },
    { label: 'Privacy Policy', to: '/about' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-16">
      {/* Top CTA bar */}
      <div className="bg-primary py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-bold text-lg text-white">🎉 Download the LM Travel App</p>
            <p className="text-blue-200 text-sm">Get exclusive app-only deals & manage bookings on the go</p>
          </div>
          <div className="flex gap-3">
            <button className="bg-white text-primary px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-50 transition flex items-center gap-2">
              <span>📱</span> App Store
            </button>
            <button className="bg-white text-primary px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-50 transition flex items-center gap-2">
              <span>🤖</span> Google Play
            </button>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-primary font-bold text-xl">LM</div>
              <div>
                <div className="font-bold text-lg text-white">LM Travel Agency</div>
                <div className="text-gray-400 text-xs">Explore India, Your Way</div>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              India's trusted travel platform offering the best deals on flights, hotels, holiday packages, trains, and buses. Your journey begins with us.
            </p>
            {/* Contact */}
            <div className="space-y-2 mb-4">
              <a href="tel:+911800568001" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
                <FaPhone className="text-accent flex-shrink-0" /> +91 1800-LMT-TRAVEL (Toll Free)
              </a>
              <a href="mailto:support@lmtravelagency.in" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
                <FaEnvelope className="text-accent flex-shrink-0" /> support@lmtravelagency.in
              </a>
              <div className="flex items-start gap-2 text-sm text-gray-400">
                <FaMapMarkerAlt className="text-accent flex-shrink-0 mt-0.5" />
                <span>LM Tower, 15th Floor, Cyber City, Gurugram, Haryana 122002</span>
              </div>
            </div>
            {/* Social */}
            <div className="flex gap-3">
              {[
                { Icon: FaFacebook, color: 'hover:text-blue-400', href: '#' },
                { Icon: FaInstagram, color: 'hover:text-pink-400', href: '#' },
                { Icon: FaTwitter, color: 'hover:text-sky-400', href: '#' },
                { Icon: FaYoutube, color: 'hover:text-red-400', href: '#' },
                { Icon: FaWhatsapp, color: 'hover:text-green-400', href: '#' },
              ].map(({ Icon, color, href }, i) => (
                <a key={i} href={href} className={`text-gray-500 ${color} transition text-xl`}><Icon /></a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Our Services</h3>
            <ul className="space-y-2">
              {links.services.map(({ label, to, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition">
                    <Icon className="text-accent text-xs" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Company</h3>
            <ul className="space-y-2">
              {links.company.map(({ label, to }) => (
                <li key={label}><Link to={to} className="text-sm text-gray-400 hover:text-white transition">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider">Support</h3>
            <ul className="space-y-2">
              {links.support.map(({ label, to }) => (
                <li key={label}><Link to={to} className="text-sm text-gray-400 hover:text-white transition">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        {/* Payment section */}
        <div className="border-t border-gray-700 mt-10 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400 mb-2 flex items-center gap-1"><FaShieldAlt className="text-green-400" /> Secure Payments Accepted</p>
              <div className="flex flex-wrap gap-2">
                {['UPI', 'Visa', 'Mastercard', 'RuPay', 'NetBanking', 'EMI'].map(m => (
                  <span key={m} className="bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-md font-medium">{m}</span>
                ))}
                <span className="bg-gray-700 text-gray-300 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1"><FaCreditCard className="text-blue-400" /> Cards</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-2xl text-gray-500">
              <SiGooglepay className="hover:text-white transition cursor-pointer" title="Google Pay" />
              <SiPhonepe className="hover:text-purple-400 transition cursor-pointer" title="PhonePe" />
              <SiPaytm className="hover:text-blue-400 transition cursor-pointer" title="Paytm" />
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-6 pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-500">© 2025 LM Travel Agency. All rights reserved. GSTIN: 07AABCL1234F1Z5</p>
          <p className="text-xs text-gray-600">Registered Travel Agent. ISO 9001:2015 Certified.</p>
        </div>
      </div>
    </footer>
  )
}
