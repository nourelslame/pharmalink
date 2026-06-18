import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Types } from 'mongoose';

export interface JwtPayload {
  sub: string;
  role: 'patient' | 'pharmacy' | 'supplier' | 'admin';
  iat?: number;
  exp?: number;
}

export const signAccessToken = (userId: Types.ObjectId | string, role: string): string => {
  const payload: JwtPayload = {
    sub: userId.toString(),
    role: role as JwtPayload['role'],
  };

  return jwt.sign(payload, env.JWT_PRIVATE_KEY, {
    algorithm: 'HS256',
    expiresIn: env.JWT_ACCESS_EXPIRY,
  });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_PRIVATE_KEY, {
    algorithms: ['HS256'],
  }) as JwtPayload;
};

export const signRefreshToken = (userId: Types.ObjectId | string): string => {
  return jwt.sign({ sub: userId.toString() }, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRY,
  });
};

export const verifyRefreshToken = (token: string): { sub: string } => {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET) as { sub: string };
};
