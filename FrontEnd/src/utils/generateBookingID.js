export const generateBookingID = () => {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let random = '';
  for (let i = 0; i < 6; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `LMT${year}${random}`;
};

export const generatePNR = () => {
  let pnr = '';
  for (let i = 0; i < 10; i++) {
    pnr += Math.floor(Math.random() * 10);
  }
  return pnr;
};

export const generateTxnID = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let txn = 'TXN';
  for (let i = 0; i < 12; i++) {
    txn += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return txn;
};
