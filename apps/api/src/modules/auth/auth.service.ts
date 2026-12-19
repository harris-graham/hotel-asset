import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import type { AuthSession, AuthUser, LoginInput, Role } from '@hotel-asset/contracts';
import { AppConfig } from '../../config/app-config.service';
import { UsersService } from '../users/users.service';
import type { AccessTokenPayload, RefreshTokenPayload } from './auth.types';

export interface IssuedSession {
  session: AuthSession;
  refreshToken: string;
}

const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly config: AppConfig,
  ) {}

  async login(input: LoginInput): Promise<IssuedSession> {
    const user = await this.users.findCredentialsByUsername(input.username);
    // Same error for unknown user and wrong password: no account enumeration.
    const valid = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !valid) throw new UnauthorizedException('Invalid username or password');
    return this.issue({ id: user.id, username: user.username, role: user.role as Role });
  }

  async refresh(refreshToken: string | undefined): Promise<IssuedSession> {
    if (!refreshToken) throw new UnauthorizedException('Missing refresh token');
    const payload = await this.verifyRefresh(refreshToken);
    const user = await this.users.findCredentialsById(payload.sub);
    // Rotation: only the most recently issued refresh token is accepted.
    if (!user || user.refreshTokenHash !== sha256(refreshToken)) {
      throw new UnauthorizedException('Refresh token is no longer valid');
    }
    return this.issue({ id: user.id, username: user.username, role: user.role as Role });
  }

  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    try {
      const payload = await this.verifyRefresh(refreshToken);
      await this.users.setRefreshTokenHash(payload.sub, null);
    } catch {
      // An invalid token means there is nothing to revoke.
    }
  }

  private async verifyRefresh(token: string): Promise<RefreshTokenPayload> {
    try {
      return await this.jwt.verifyAsync<RefreshTokenPayload>(token, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  private async issue(user: AuthUser): Promise<IssuedSession> {
    const accessPayload: AccessTokenPayload = { sub: user.id, username: user.username, role: user.role };
    const refreshPayload: RefreshTokenPayload = { sub: user.id, jti: randomUUID() };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: this.config.get('JWT_ACCESS_SECRET'),
        expiresIn: this.config.get('ACCESS_TOKEN_TTL'),
      }),
      this.jwt.signAsync(refreshPayload, {
        secret: this.config.get('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get('REFRESH_TOKEN_TTL'),
      }),
    ]);
    await this.users.setRefreshTokenHash(user.id, sha256(refreshToken));
    return { session: { accessToken, user }, refreshToken };
  }
}
