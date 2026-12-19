import type { CreateUserInput, UpdateUserInput, User } from '@hotel-asset/contracts';
import { useCreate, useList, useRemove, useUpdate } from '../../lib/crud';

export const USERS_PATH = '/users';
export const usersKey = ['users'];

const affected = [usersKey];

export const useUsers = () => useList<User[]>(usersKey, USERS_PATH);
export const useCreateUser = () => useCreate<CreateUserInput, User>(USERS_PATH, affected);
export const useUpdateUser = () => useUpdate<UpdateUserInput, User>(USERS_PATH, affected);
export const useDeleteUser = () => useRemove(USERS_PATH, affected);
