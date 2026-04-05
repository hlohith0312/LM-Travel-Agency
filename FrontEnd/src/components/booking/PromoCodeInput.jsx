import { useState, useEffect } from 'react';
import { FaTag, FaCheckCircle, FaTimes, FaSpinner } from 'react-icons/fa';
import api from '../../utils/api';

export default function PromoCodeInput({ bookingType, baseFare, operatorName, paymentMethod, onDiscountApplied }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [appliedCode, setAppliedCode] = useState(null);

  useEffect(() => {
    if (appliedCode) {
      setAppliedCode(null);
      setSuccess('');
      onDiscountApplied(0, null);
      setError('Payment method changed. Please click Apply again.');
    } else if (error) {
      setError('');
    }
  }, [paymentMethod]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      const res = await api.post('/bookings/verify-coupon', {
        code: code.trim(),
        booking_type: bookingType,
        operator_name: operatorName,
        payment_method: paymentMethod,
        base_fare: baseFare
      });
      
      setSuccess(`Congratulations! ₹${res.data.discount} saved using ${res.data.code}.`);
      setAppliedCode(res.data.code);
      onDiscountApplied(res.data.discount, res.data.code);
    } catch (err) {
      setError(err.message || err.response?.data?.error || 'Failed to verify promo code');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setCode('');
    setSuccess('');
    setError('');
    setAppliedCode(null);
    onDiscountApplied(0, null);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mt-4">
      <h3 className="text-sm font-bold text-dark mb-3 flex items-center gap-2">
        <FaTag className="text-primary" /> Have a Promo Code?
      </h3>
      
      {!appliedCode ? (
        <form onSubmit={handleApply} className="flex gap-2 relative">
          <input
            type="text"
            placeholder="Enter Code (e.g. FIRSTBUS)"
            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-sm font-medium uppercase tracking-wider focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary placeholder:normal-case placeholder:tracking-normal"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError('');
            }}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!code.trim() || loading}
            className="bg-dark text-white px-6 rounded-lg font-bold text-sm hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
          >
            {loading ? <FaSpinner className="animate-spin" /> : 'Apply'}
          </button>
        </form>
      ) : (
        <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center gap-3">
            <FaCheckCircle className="text-green-500 text-lg" />
            <div>
              <div className="text-xs text-gray-500 font-medium">Promo Applied</div>
              <div className="text-dark font-bold text-sm tracking-wider uppercase">{appliedCode}</div>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-red-500 hover:text-red-600 p-2 text-sm font-bold flex items-center gap-1 transition-colors"
          >
            <FaTimes /> Remove
          </button>
        </div>
      )}

      {error && <div className="text-red-500 text-xs font-bold mt-3 ml-1 animate-pulse">{error}</div>}
      {success && <div className="text-green-600 text-xs font-bold mt-3 ml-1">{success}</div>}
    </div>
  );
}
