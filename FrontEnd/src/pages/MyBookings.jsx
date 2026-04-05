import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { FaPlane, FaHotel, FaBoxOpen, FaTrain, FaBus, FaCalendarAlt, FaFileDownload, FaChevronRight } from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

const TYPE_ICONS = {
  flight: <FaPlane className="text-blue-500" />,
  hotel: <FaHotel className="text-orange-500" />,
  package: <FaBoxOpen className="text-purple-500" />,
  train: <FaTrain className="text-green-500" />,
  bus: <FaBus className="text-red-500" />
}

export default function MyBookings() {
  const [activeTab, setActiveTab] = useState('upcoming')
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: async () => {
      const res = await api.get('/bookings/my')
      return res.data.bookings || []
    }
  })

  if (isLoading) return <div className="min-h-screen pt-20"><LoadingSpinner /></div>

  const bookings = data || []
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = bookings.filter(b => {
    const d = new Date(b.travel_date || b.check_in);
    return d >= today && (b.status === 'confirmed' || b.status === 'completed');
  });
  
  const past = bookings.filter(b => {
    const d = new Date(b.travel_date || b.check_in);
    return d < today && (b.status === 'confirmed' || b.status === 'completed');
  });
  
  const cancelled = bookings.filter(b => b.status === 'cancelled');

  const displayBookings = activeTab === 'upcoming' ? upcoming : activeTab === 'past' ? past : cancelled

  const getBookingName = (b) => {
    const name = b.item_snapshot?.name;
    if (!name || name === 'undefined undefined') {
      return (b.booking_type ? b.booking_type.charAt(0).toUpperCase() + b.booking_type.slice(1) + ' Booking' : 'Booking Reference');
    }
    return name;
  };

  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 bg-blue-600 rounded-2xl p-8 mb-8 text-white flex flex-col sm:flex-row justify-between items-center shadow-lg">
        <div>
          <h1 className="text-3xl font-black mb-1">My Bookings</h1>
          <p className="text-blue-200">Manage your upcoming trips and view past itineraries</p>
        </div>
        <div className="mt-4 sm:mt-0 text-center bg-white/10 px-6 py-3 rounded-xl backdrop-blur-sm border border-white/20">
          <div className="text-sm font-semibold text-blue-200 uppercase tracking-widest">LM Points</div>
          <div className="text-3xl font-black text-yellow-300">{user?.loyalty_points || 0}</div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          {[
            { id: 'upcoming', label: `Upcoming (${upcoming.length})` },
            { id: 'past', label: `Completed (${past.length})` },
            { id: 'cancelled', label: `Cancelled (${cancelled.length})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-bold border-b-2 text-sm transition-colors ${
                activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-dark'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {displayBookings.length === 0 ? (
          <div className="card p-12 text-center border-dashed border-2 border-gray-200 bg-gray-50/50">
            <div className="w-20 h-20 bg-blue-50 text-primary rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              <FaCalendarAlt />
            </div>
            <h3 className="text-xl font-bold text-dark mb-2">No {activeTab} bookings found</h3>
            <p className="text-gray-500 mb-6">Looks like you don't have any trips in this category.</p>
            <button onClick={() => navigate('/')} className="btn-primary px-8 py-3">Start Planning</button>
          </div>
        ) : (
          <div className="space-y-6">
            {displayBookings.map(b => (
              <div key={b._id} className="card p-0 overflow-hidden border border-gray-200 hover:border-gray-300 transition-colors group">
                <div className="flex flex-col md:flex-row">
                  
                  {/* Image & Type */}
                  <div className="w-full md:w-48 h-32 md:h-auto relative bg-gray-100 flex-shrink-0">
                    {b.item_snapshot?.photo ? (
                      <img src={b.item_snapshot.photo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">
                        {TYPE_ICONS[b.booking_type]}
                      </div>
                    )}
                    <div className="absolute top-2 left-2 bg-white/95 px-2 py-1 rounded-md text-xs font-bold shadow-sm flex items-center gap-1.5 capitalize">
                      {TYPE_ICONS[b.booking_type]} {b.booking_type}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-lg text-dark line-clamp-1 pr-4">{getBookingName(b)}</h3>
                        <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                          b.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                          b.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {b.status}
                        </span>
                      </div>
                      
                      <div className="text-sm text-gray-500 flex flex-wrap gap-x-4 gap-y-1 mb-4">
                        <span className="font-medium text-dark">ID: {b.booking_id}</span>
                        <span>Date: {new Date(b.travel_date || b.check_in).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric'})}</span>
                        {b.travelers?.length > 0 && <span>👤 {b.travelers.length} {b.travelers.length === 1 ? 'Traveler' : 'Travelers'}</span>}
                      </div>

                      {b.booking_type === 'train' && (
                        <div className="bg-blue-50 bg-opacity-50 rounded-lg p-3 mb-4 text-sm border border-blue-100 flex gap-6">
                          <div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">PNR Number</div>
                            <div className="text-lg font-black text-primary letter-spacing-1">{b.pnr || 'GENERATING...'}</div>
                          </div>
                          <div className="flex-1 flex gap-4 overflow-x-auto pb-1">
                            {b.travelers?.slice(0, 3).map((t, i) => {
                              const assign = b.item_snapshot?.train_assignments?.[i] || { coach: b.item_snapshot?.coach || 'B3', berth: (b.item_snapshot?.berth_no || 24) + i };
                               return (
                                <div key={i} className="bg-white border border-gray-200 px-3 py-1.5 rounded-md shadow-sm whitespace-nowrap">
                                  <div className="text-[10px] text-gray-400 capitalize">{t.firstName || `Pass. ${i+1}`}</div>
                                  <div className="font-bold text-dark">{assign.coach} / {assign.berth}</div>
                                </div>
                              );
                            })}
                            {b.travelers?.length > 3 && (
                               <div className="flex items-center text-xs font-bold text-primary">+{b.travelers.length - 3} more</div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-end border-t border-gray-100 pt-4 mt-auto">
                      <div>
                        <div className="text-xs text-gray-400">Total Amount</div>
                        <div className="font-black text-lg text-primary">{formatINR(b.pricing?.total || 0)}</div>
                      </div>
                      
                      <div className="flex gap-3">
                        {b.status === 'confirmed' && (
                          <button 
                            onClick={(e) => {
                              const printWindow = window.open('', '_blank');
                              const html = `
                                <html>
                                  <head>
                                    <title>Invoice - ${b.booking_id}</title>
                                    <style>
                                      body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
                                      .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 30px; }
                                      .logo { font-size: 24px; font-weight: bold; color: #1e40af; }
                                      .details { display: grid; grid-template-cols: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
                                      .section-title { font-weight: bold; text-transform: uppercase; font-size: 12px; color: #666; margin-bottom: 10px; }
                                      table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                                      th { text-align: left; background: #f9fafb; padding: 12px; border-bottom: 1px solid #eee; }
                                      td { padding: 12px; border-bottom: 1px solid #eee; }
                                      .total { text-align: right; font-size: 20px; font-weight: bold; color: #1e40af; margin-top: 20px; }
                                      .footer { margin-top: 50px; font-size: 12px; color: #999; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
                                      @media print { .no-print { display: none; } }
                                    </style>
                                  </head>
                                  <body>
                                    <div class="header">
                                      <div class="logo">LM Travel Agency</div>
                                      <div>
                                        <div style="font-weight:bold">Tax Invoice</div>
                                        <div>Order ID: ${b.booking_id}</div>
                                        <div>Date: ${new Date().toLocaleDateString()}</div>
                                      </div>
                                    </div>
                                    
                                    <div class="details">
                                      <div>
                                        <div class="section-title">Billed To</div>
                                        <div style="font-weight:bold">${user?.name}</div>
                                        <div>${user?.email}</div>
                                      </div>
                                      <div style="text-align:right">
                                        <div class="section-title">Service Details</div>
                                        <div style="font-weight:bold; text-transform:uppercase">${b.booking_type}</div>
                                        <div>${getBookingName(b)}</div>
                                        <div>Travel Date: ${new Date(b.travel_date || b.check_in).toLocaleDateString()}</div>
                                      </div>
                                    </div>

                                    <table>
                                      <thead>
                                        <tr>
                                          <th>Description</th>
                                          <th style="text-align:right">Amount</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        <tr>
                                          <td>${getBookingName(b)} (${b.booking_type})</td>
                                          <td style="text-align:right">₹${Number(b.pricing?.base_fare || 0).toLocaleString('en-IN')}</td>
                                        </tr>
                                        <tr>
                                          <td>Taxes & Fees (GST)</td>
                                          <td style="text-align:right">₹${Number(b.pricing?.taxes || 0).toLocaleString('en-IN')}</td>
                                        </tr>
                                        <tr>
                                          <td>Convenience Fee</td>
                                          <td style="text-align:right">₹${Number(b.pricing?.convenience_fee || 0).toLocaleString('en-IN')}</td>
                                        </tr>
                                      </tbody>
                                    </table>

                                    <div class="total">Total Amount Paid: ₹${Number(b.pricing?.total || 0).toLocaleString('en-IN')}</div>
                                    
                                    <div class="footer">
                                      <p>This is a computer generated invoice and does not require a signature.</p>
                                      <p>LM Travel Agency • Powered by Innovation</p>
                                    </div>
                                    <script>window.print();<\/script>
                                  </body>
                                </html>
                              `;
                              printWindow.document.write(html);
                              printWindow.document.close();
                            }}
                            className="text-gray-500 hover:text-primary transition-colors flex items-center gap-1 text-sm font-bold"
                          >
                            <FaFileDownload /> Invoice
                          </button>
                        )}
                        <Link to={`/my-bookings/${b._id}`} className="flex items-center gap-1 text-sm font-bold text-primary bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors">
                          Details <FaChevronRight className="text-[10px]" />
                        </Link>
                      </div>
                    </div>
                  </div>
                  
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
