import type { CreateWriteOffInput, WriteOff } from '@hotel-asset/contracts';
import { useCreate, useList } from '../../lib/crud';

export const WRITE_OFFS_PATH = '/write-offs';
export const writeOffsKey = ['write-offs'];

// A write-off removes stock and bumps the acting user's counters.
export const useWriteOffs = () => useList<WriteOff[]>(writeOffsKey, WRITE_OFFS_PATH);
export const useCreateWriteOff = () =>
  useCreate<CreateWriteOffInput, WriteOff>(WRITE_OFFS_PATH, [
    writeOffsKey,
    ['inventory'],
    ['materials'],
    ['users'],
  ]);
