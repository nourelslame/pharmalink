import crypto from 'crypto';

export const generateReservationCode = (): string => {
  const year = new Date().getFullYear();
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars
  return `RES-${year}-${randomChars}`;
};

export const generateOrderNumber = (): string => {
  const year = new Date().getFullYear();
  const randomChars = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 chars
  return `ORD-${year}-${randomChars}`;
};
