import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  userId: string;
  tokenVersion: number;
  iat?: number;
  exp?: number;
}

export class JWTService {
  static generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'niazfinder-chat',
      audience: 'niazfinder-users'
    });
  }

  static generateRefreshToken(payload: Omit<RefreshTokenPayload, 'iat' | 'exp'>): string {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
      issuer: 'niazfinder-chat',
      audience: 'niazfinder-refresh'
    });
  }

  static verifyAccessToken(token: string): JWTPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET, {
        issuer: 'niazfinder-chat',
        audience: 'niazfinder-users'
      }) as JWTPayload;
    } catch (error) {
      console.error('JWT verification failed:', error);
      return null;
    }
  }

  static verifyRefreshToken(token: string): RefreshTokenPayload | null {
    try {
      return jwt.verify(token, JWT_SECRET, {
        issuer: 'niazfinder-chat',
        audience: 'niazfinder-refresh'
      }) as RefreshTokenPayload;
    } catch (error) {
      console.error('Refresh token verification failed:', error);
      return null;
    }
  }

  static generateTokenPair(user: { userId: string; email: string; role: string; tokenVersion: number }) {
    const accessToken = this.generateAccessToken({
      userId: user.userId,
      email: user.email,
      role: user.role
    });

    const refreshToken = this.generateRefreshToken({
      userId: user.userId,
      tokenVersion: user.tokenVersion
    });

    return { accessToken, refreshToken };
  }
}
