import type { Role } from '@hotel-asset/contracts';

export interface AccessTokenPayload {
  sub: number;
  username: string;
  role: Role;
}

export interface RefreshTokenPayload {
  sub: number;
  /** Random id so two tokens issued in the same second are still distinct. */
  jti: string;
}

export const REFRESH_COOKIE = 'refreshToken';
