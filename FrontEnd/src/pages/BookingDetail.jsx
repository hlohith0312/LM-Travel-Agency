import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FaArrowLeft, FaPrint, FaMapMarkerAlt, FaCalendarAlt, FaUser, FaEnvelope, FaPhone, FaCheckCircle, FaTimesCircle, FaPlane, FaHotel, FaBoxOpen } from 'react-icons/fa'
import api from '../utils/api'
import { formatINR } from '../utils/formatCurrency'
import LoadingSpinner from '../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

export default function BookingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [cancelling, setCancelling] = useState(false)

  const { data: booking, isLoading, error, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: async () => {
      const res = await api.get(`/bookings/${id}`)
      return res.data.booking
    }
  })

  if (isLoading) return <div className="min-h-screen pt-20"><LoadingSpinner /></div>
  if (error || !booking) return <div className="min-h-screen pt-32 text-center text-xl text-gray-500">Booking not found</div>

  const handleCancelBooking = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking? Cancellation charges may apply.')) return
    
    setCancelling(true)
    try {
      await api.post(`/bookings/${id}/cancel`, { reason: 'User requested cancellation' })
      toast.success('Booking cancelled successfully')
      refetch()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel booking')
    } finally {
      setCancelling(false)
    }
  }

  const isUpcoming = booking.status === 'confirmed' && new Date(booking.travel_date || booking.check_in) > new Date()

  return (
    <div className="min-h-screen bg-light pt-20 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <button onClick={() => navigate('/my-bookings')} className="text-gray-500 hover:text-primary flex items-center gap-2 font-semibold">
            <FaArrowLeft /> Back to Bookings
          </button>
          <div className="flex gap-3">
            <button className="bg-white border border-gray-200 text-gray-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-50 flex items-center gap-2 text-sm shadow-sm" onClick={() => window.print()}>
              <FaPrint /> Print Invoice
            </button>
            {isUpcoming && (
              <button 
                onClick={handleCancelBooking} 
                disabled={cancelling}
                className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-lg font-semibold hover:bg-red-50 text-sm shadow-sm disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            )}
          </div>
        </div>

        {/* Status Banner */}
        <div className={`p-4 rounded-t-2xl flex items-center gap-3 text-white ${
          booking.status === 'confirmed' ? 'bg-green-600' : 
          booking.status === 'cancelled' ? 'bg-red-600' : 'bg-gray-600'
        }`}>
          {booking.status === 'confirmed' ? <FaCheckCircle className="text-2xl" /> : booking.status === 'cancelled' ? <FaTimesCircle className="text-2xl" /> : <FaCheckCircle className="text-2xl" />}
          <div>
            <h2 className="text-lg font-bold capitalize">Booking {booking.status}</h2>
            <p className="text-sm opacity-90">Booking ID: {booking.booking_id} • PNR: {booking.pnr || 'N/A'}</p>
          </div>
        </div>

        {/* Main Details */}
        <div className="bg-white p-6 md:p-8 rounded-b-2xl shadow-sm border border-gray-200 border-t-0">
          
          <div className="flex flex-col md:flex-row gap-8 pb-8 border-b border-gray-100">
            {booking.item_snapshot?.photo && (
              <img src={booking.item_snapshot.photo} className="w-full md:w-48 h-32 object-cover rounded-xl" alt="Booking" />
            )}
            <div className="flex-1">
              <div className="uppercase tracking-wider text-xs font-bold text-gray-400 mb-1">{booking.booking_type}</div>
              <h1 className="text-2xl font-black text-dark mb-2">{booking.item_snapshot?.name || 'Booking Reference'}</h1>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">Primary Guest</div>
                  <div className="font-bold flex items-center gap-2"><FaUser className="text-gray-400" /> {booking.travelers[0]?.first_name} {booking.travelers[0]?.last_name}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">Date & Time</div>
                  <div className="font-bold flex items-center gap-2"><FaCalendarAlt className="text-gray-400" /> {new Date(booking.travel_date || booking.check_in).toLocaleDateString()}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-b border-gray-100">
            {/* Contact Details */}
            <div>
              <h3 className="text-lg font-bold text-dark mb-4">Contact Details</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-primary flex items-center justify-center"><FaEnvelope /></div>
                  <div>
                    <div className="text-xs text-gray-500">Email</div>
                    <div className="font-medium">{booking.contact?.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-50 text-primary flex items-center justify-center"><FaPhone /></div>
                  <div>
                    <div className="text-xs text-gray-500">Phone</div>
                    <div className="font-medium">{booking.contact?.phone}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Travelers */}
            <div>
              <h3 className="text-lg font-bold text-dark mb-4">Travelers / Guests ({booking.travelers?.length || 0})</h3>
              <div className="space-y-2">
                {booking.travelers?.map((t, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center text-sm border border-gray-100">
                    <span className="font-medium">{t.first_name} {t.last_name}</span>
                    <span className="text-gray-500">{t.age} yrs • {t.gender}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="py-8">
            <h3 className="text-lg font-bold text-dark mb-4">Payment Summary</h3>
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Base Fare</span>
                  <span className="font-medium text-dark">{formatINR(booking.pricing?.base_fare || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Taxes & Fees</span>
                  <span className="font-medium text-dark">{formatINR(booking.pricing?.taxes || 0)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Convenience Fee</span>
                  <span className="font-medium text-dark">{formatINR(booking.pricing?.convenience_fee || 0)}</span>
                </div>
                
                {booking.status === 'cancelled' && booking.cancellation && (
                  <>
                    <div className="border-t border-dashed border-gray-300 my-3" />
                    <div className="flex justify-between text-red-600 font-bold">
                      <span>Refund Processed</span>
                      <span>{formatINR(booking.cancellation.refund_amount || 0)}</span>
                    </div>
                  </>
                )}

                <div className="border-t border-dashed border-gray-300 my-3" />
                <div className="flex justify-between font-black text-lg text-primary">
                  <span>Total Amount Paid</span>
                  <span>{formatINR(booking.pricing?.total || 0)}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500 flex justify-between">
                <span>Payment Method: <strong className="text-dark">{booking.payment?.method}</strong></span>
                <span>Transaction ID: <strong className="text-dark">{booking.payment?.transaction_id}</strong></span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
