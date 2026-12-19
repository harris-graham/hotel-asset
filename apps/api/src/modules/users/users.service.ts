import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import type { CreateUserInput, Role, UpdateUserInput, User } from '@hotel-asset/contracts';
import type { User as UserRow } from '@prisma/client';
import { UsersRepository, UserWithCounts } from './users.repository';

const BCRYPT_ROUNDS = 12;

const toDto = (row: UserWithCounts): User => ({
  id: row.id,
  username: row.username,
  role: row.role as Role,
  transferCount: row._count.transfers,
  writeOffCount: row._count.writeOffs,
});

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  async list(): Promise<User[]> {
    return (await this.repository.findAll()).map(toDto);
  }

  async create(input: CreateUserInput): Promise<User> {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const row = await this.repository.create({
      username: input.username,
      passwordHash,
      role: input.role,
    });
    return toDto(row);
  }

  async update(id: number, input: UpdateUserInput): Promise<User> {
    await this.getOrThrow(id);
    const passwordHash = input.password ? await bcrypt.hash(input.password, BCRYPT_ROUNDS) : undefined;
    const row = await this.repository.update(id, {
      username: input.username,
      role: input.role,
      passwordHash,
    });
    return toDto(row);
  }

  async remove(id: number): Promise<void> {
    await this.getOrThrow(id);
    await this.repository.delete(id);
  }

  /** Credentials lookups are internal to the auth module and never leave the API. */
  findCredentialsByUsername(username: string): Promise<UserRow | null> {
    return this.repository.findByUsername(username);
  }

  findCredentialsById(id: number): Promise<UserRow | null> {
    return this.repository.findRawById(id);
  }

  async setRefreshTokenHash(id: number, hash: string | null): Promise<void> {
    await this.repository.setRefreshTokenHash(id, hash);
  }

  private async getOrThrow(id: number): Promise<UserWithCounts> {
    const row = await this.repository.findById(id);
    if (!row) throw new NotFoundException(`User ${id} not found`);
    return row;
  }
}
