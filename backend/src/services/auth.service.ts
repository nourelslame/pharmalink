import { User, IUser } from '../models/User';
import { Pharmacy } from '../models/Pharmacy';
import { Supplier } from '../models/Supplier';
import { hashPassword, comparePassword, hashToken, generateRefreshToken } from '../utils/bcrypt';
import { signAccessToken, signRefreshToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { redis } from '../config/redis';

export const registerUser = async (userData: Partial<IUser>) => {
  const { fullName, email, password, role, phone, preferredLanguage } = userData;

  if (role === 'admin') {
    throw new ApiError(403, 'FORBIDDEN', 'Cannot register as admin');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, 'CONFLICT', 'Email already in use');
  }

  const hashedPassword = await hashPassword(password!);

  const user = await User.create({
    fullName,
    email,
    password: hashedPassword,
    role,
    phone,
    preferredLanguage,
  });

  const accessToken = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);
  const hashedRefreshToken = hashToken(refreshToken);

  user.refreshTokens.push(hashedRefreshToken);
  await user.save();

  return { user, accessToken, refreshToken };
};

export const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user || !user.isActive) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  const isMatch = await comparePassword(password, user.password!);
  if (!isMatch) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid email or password');
  }

  user.lastLogin = new Date();

  const accessToken = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id);
  const hashedRefreshToken = hashToken(refreshToken);

  user.refreshTokens.push(hashedRefreshToken);
  await user.save();

  // Omit password from result
  const userObj = user.toObject();
  delete userObj.password;

  return { user: userObj, accessToken, refreshToken };
};

export const logoutUser = async (userId: string, jti: string, refreshToken: string, tokenExp: number) => {
  const user = await User.findById(userId);
  if (!user) return;

  const hashedRefreshToken = hashToken(refreshToken);
  user.refreshTokens = user.refreshTokens.filter(rt => rt !== hashedRefreshToken);
  await user.save();

  // Add access token to blacklist in Redis
  const now = Math.floor(Date.now() / 1000);
  const ttl = tokenExp - now;
  if (ttl > 0) {
    await redis.set(`blacklist:jti:${jti}`, '1', 'EX', ttl);
  }
};

export const refreshTokens = async (userId: string, oldRefreshToken: string) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(401, 'UNAUTHORIZED', 'User not found');
  }

  const hashedOldToken = hashToken(oldRefreshToken);

  if (!user.refreshTokens.includes(hashedOldToken)) {
    // Token reuse detected! Revoke all tokens
    user.refreshTokens = [];
    await user.save();
    throw new ApiError(401, 'UNAUTHORIZED', 'Invalid refresh token. Please login again');
  }

  const newAccessToken = signAccessToken(user._id, user.role);
  const newRefreshToken = signRefreshToken(user._id);
  const hashedNewToken = hashToken(newRefreshToken);

  // Replace old token with new token
  user.refreshTokens = user.refreshTokens.filter(rt => rt !== hashedOldToken);
  user.refreshTokens.push(hashedNewToken);
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

export const forgotPassword = async (email: string) => {
  const user = await User.findOne({ email });
  if (!user) {
    // Return silently to prevent email enumeration
    return;
  }

  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Store OTP in Redis with 10 minute expiry
  await redis.set(`pharmalink:otp:${email}`, otp, 'EX', 10 * 60);

  // In a real scenario, we would send an email here using nodemailer
  console.log(`[DEV] Password reset OTP for ${email}: ${otp}`);
};

export const resetPassword = async (email: string, otp: string, newPassword: string) => {
  const storedOtp = await redis.get(`pharmalink:otp:${email}`);
  
  if (!storedOtp || storedOtp !== otp) {
    throw new ApiError(400, 'BAD_REQUEST', 'Invalid or expired OTP');
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }

  user.password = await hashPassword(newPassword);
  // Revoke all existing sessions
  user.refreshTokens = [];
  await user.save();

  // Delete OTP
  await redis.del(`pharmalink:otp:${email}`);
};
