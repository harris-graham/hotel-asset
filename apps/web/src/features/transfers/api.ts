import type { CreateTransferInput, Transfer } from '@hotel-asset/contracts';
import { useCreate, useList } from '../../lib/crud';

export const TRANSFERS_PATH = '/transfers';
export const transfersKey = ['transfers'];

// A transfer moves stock and bumps the acting user's counters.
export const useTransfers = () => useList<Transfer[]>(transfersKey, TRANSFERS_PATH);
export const useCreateTransfer = () =>
  useCreate<CreateTransferInput, Transfer>(TRANSFERS_PATH, [transfersKey, ['inventory'], ['users']]);
