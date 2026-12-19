import { Injectable } from '@nestjs/common';
import type { User as UserRow } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export type UserWithCounts = UserRow & { _count: { transfers: number; writeOffs: number } };

const withCounts = { _count: { select: { transfers: true, writeOffs: true } } } as const;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findAll(): Promise<UserWithCounts[]> {
    return this.prisma.user.findMany({ include: withCounts, orderBy: { username: 'asc' } });
  }

  findById(id: number): Promise<UserWithCounts | null> {
    return this.prisma.user.findUnique({ where: { id }, include: withCounts });
  }

  findByUsername(username: string): Promise<UserRow | null> {
    return this.prisma.user.findUnique({ where: { username } });
  }

  findRawById(id: number): Promise<UserRow | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  create(data: { username: string; passwordHash: string; role: string }): Promise<UserWithCounts> {
    return this.prisma.user.create({ data, include: withCounts });
  }

  update(
    id: number,
    data: { username?: string; passwordHash?: string; role?: string },
  ): Promise<UserWithCounts> {
    return this.prisma.user.update({ where: { id }, data, include: withCounts });
  }

  setRefreshTokenHash(id: number, refreshTokenHash: string | null): Promise<UserRow> {
    return this.prisma.user.update({ where: { id }, data: { refreshTokenHash } });
  }

  delete(id: number): Promise<UserRow> {
    return this.prisma.user.delete({ where: { id } });
  }
}
