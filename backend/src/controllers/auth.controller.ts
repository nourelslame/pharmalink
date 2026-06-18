import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { ApiResponse } from '../utils/ApiResponse';
import { env } from '../config/env';
import { verifyAccessToken, verifyRefreshToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

const setRefreshTokenCookie = (res: Response, token: string) => {
  res.cookie('__rt', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const register = async (req: Request, res: Response) => {
  const result = await authService.registerUser(req.body);
  setRefreshTokenCookie(res, result.refreshToken);
  res.status(201).json(new ApiResponse({ user: result.user, accessToken: result.accessToken }, 'Registration successful'));
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await authService.loginUser(email, password);
  setRefreshTokenCookie(res, result.refreshToken);
  res.json(new ApiResponse({ user: result.user, accessToken: result.accessToken }, 'Login successful'));
};

export const refresh = async (req: Request, res: Response) => {
  const oldRefreshToken = req.cookies['__rt'];
  if (!oldRefreshToken) {
    return res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'No refresh token' } });
  }

  try {
    const payload = verifyRefreshToken(oldRefreshToken);
    const result = await authService.refreshTokens(payload.sub, oldRefreshToken);
    setRefreshTokenCookie(res, result.refreshToken);
    res.json(new ApiResponse({ accessToken: result.accessToken }, 'Token refreshed'));
  } catch (error) {
    res.status(401).json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Invalid refresh token' } });
  }
};

export const logout = async (req: AuthenticatedRequest, res: Response) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(' ')[1];
  const oldRefreshToken = req.cookies['__rt'];

  if (req.user && token && oldRefreshToken) {
    try {
      const payload = verifyAccessToken(token); // To get expiry
      await authService.logoutUser(req.user._id, token, oldRefreshToken, payload.exp!);
    } catch (e) {
      // Ignore if token is already expired
    }
  }

  res.clearCookie('__rt');
  res.json(new ApiResponse({}, 'Logout successful'));
};

export const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  await authService.forgotPassword(email);
  res.json(new ApiResponse({}, 'If that email exists, a password reset OTP has been sent.'));
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, otp, newPassword } = req.body;
  await authService.resetPassword(email, otp, newPassword);
  res.json(new ApiResponse({}, 'Password reset successful'));
};
