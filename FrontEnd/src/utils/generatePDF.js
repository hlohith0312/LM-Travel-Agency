import jsPDF from 'jspdf';
import { formatDate, formatDateTime } from './formatDate';
import { formatINR } from './formatCurrency';

export const generateETicket = (booking) => {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(0, 53, 128);
  doc.rect(0, 0, pageW, 35, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('LM TRAVEL AGENCY', pageW / 2, 15, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Explore India, Your Way  |  www.lmtravelagency.in', pageW / 2, 23, { align: 'center' });
  doc.text('support@lmtravelagency.in  |  +91 1800-LMT-TRAVEL', pageW / 2, 29, { align: 'center' });

  // E-Ticket badge
  doc.setFillColor(0, 166, 81);
  doc.roundedRect(74, 38, 62, 12, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('✓ E-TICKET CONFIRMED', pageW / 2, 46, { align: 'center' });

  // Booking info box
  doc.setDrawColor(0, 53, 128);
  doc.setLineWidth(0.5);
  doc.rect(10, 55, pageW - 20, 30);
  doc.setTextColor(0, 53, 128);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Booking ID: ${booking.booking_id || 'N/A'}`, 15, 63);
  doc.text(`PNR: ${booking.pnr || 'N/A'}`, 15, 70);
  doc.text(`Type: ${(booking.booking_type || '').toUpperCase()}`, 15, 77);
  doc.text(`Booked: ${formatDateTime(booking.booked_at)}`, pageW / 2, 63);
  doc.text(`Status: CONFIRMED`, pageW / 2, 70);
  doc.text(`Txn ID: ${booking.payment?.transaction_id || 'N/A'}`, pageW / 2, 77);

  // Traveler details
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PASSENGER DETAILS', 10, 95);
  doc.setLineWidth(0.3);
  doc.line(10, 97, pageW - 10, 97);

  if (booking.travelers && booking.travelers.length > 0) {
    booking.travelers.forEach((t, i) => {
      const y = 105 + i * 10;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(60, 60, 60);
      doc.text(`${i + 1}. ${t.title || ''} ${t.first_name || ''} ${t.last_name || ''}`, 15, y);
      if (t.age) doc.text(`Age: ${t.age}  |  Gender: ${t.gender || 'N/A'}`, 100, y);
    });
  }

  // Price summary
  const priceY = 145;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 30, 30);
  doc.text('PRICE SUMMARY', 10, priceY);
  doc.line(10, priceY + 2, pageW - 10, priceY + 2);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  const p = booking.pricing || {};
  doc.text(`Base Fare:`, 15, priceY + 10);
  doc.text(formatINR(p.base_fare || 0), pageW - 15, priceY + 10, { align: 'right' });
  doc.text(`Taxes & Fees:`, 15, priceY + 17);
  doc.text(formatINR(p.taxes || 0), pageW - 15, priceY + 17, { align: 'right' });
  doc.text(`GST:`, 15, priceY + 24);
  doc.text(formatINR(p.gst || 0), pageW - 15, priceY + 24, { align: 'right' });
  doc.text(`Convenience Fee:`, 15, priceY + 31);
  doc.text(formatINR(p.convenience_fee || 0), pageW - 15, priceY + 31, { align: 'right' });

  // Total
  doc.setFillColor(0, 53, 128);
  doc.rect(10, priceY + 35, pageW - 20, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL PAID:', 15, priceY + 42);
  doc.text(formatINR(p.total || 0), pageW - 15, priceY + 42, { align: 'right' });

  // Payment method
  doc.setTextColor(60, 60, 60);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`Payment Method: ${booking.payment?.method || 'N/A'}  |  Paid on: ${formatDateTime(booking.payment?.payment_time || booking.booked_at)}`, pageW / 2, priceY + 55, { align: 'center' });

  // Important instructions
  doc.setFillColor(255, 248, 220);
  doc.rect(10, 220, pageW - 20, 40, 'F');
  doc.setTextColor(180, 100, 0);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('IMPORTANT INSTRUCTIONS', 15, 228);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 60, 0);
  const instructions = [
    '• Carry a valid government-issued photo ID proof (Aadhar/Passport/Voter ID).',
    '• Arrive at least 2 hours before departure for flights, 30 mins for trains.',
    '• This e-ticket is valid along with a photo ID matching passenger name.',
    '• For cancellations, contact support@lmtravelagency.in within 24 hours.',
  ];
  instructions.forEach((line, i) => doc.text(line, 15, 235 + i * 6));

  // Footer
  doc.setFillColor(245, 247, 250);
  doc.rect(0, 272, pageW, 25, 'F');
  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text('This is a computer-generated ticket and does not require a signature.', pageW / 2, 280, { align: 'center' });
  doc.text('LM Travel Agency  |  GSTIN: 07AABCL1234F1Z5  |  support@lmtravelagency.in', pageW / 2, 286, { align: 'center' });
  doc.text('© 2025 LM Travel Agency. All rights reserved.', pageW / 2, 292, { align: 'center' });

  doc.save(`LMT-Ticket-${booking.booking_id || 'ticket'}.pdf`);
};
