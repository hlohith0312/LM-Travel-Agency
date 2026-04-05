import { format, parseISO, isValid } from 'date-fns';

const safeDate = (date) => {
  if (!date) return new Date();
  if (date instanceof Date) return date;
  const parsed = typeof date === 'string' ? parseISO(date) : new Date(date);
  return isValid(parsed) ? parsed : new Date();
};

export const formatDate = (date) => {
  return format(safeDate(date), 'dd/MM/yyyy');
};

export const formatDateLong = (date) => {
  return format(safeDate(date), 'dd MMM yyyy, EEE');
};

export const formatDateShort = (date) => {
  return format(safeDate(date), 'dd MMM');
};

export const formatDateTime = (date) => {
  return format(safeDate(date), 'dd/MM/yyyy HH:mm');
};

export const formatMonthYear = (date) => {
  return format(safeDate(date), 'MMM yyyy');
};

export const formatInputDate = (date) => {
  return format(safeDate(date), 'yyyy-MM-dd');
};
