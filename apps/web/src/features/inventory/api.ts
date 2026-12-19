import type { AddStockInput, InventoryItem } from '@hotel-asset/contracts';
import { useCreate, useList } from '../../lib/crud';

export const INVENTORY_PATH = '/inventory';
export const inventoryKey = ['inventory'];

// Stocking a material changes the "unused materials" list too.
export const useInventory = () => useList<InventoryItem[]>(inventoryKey, INVENTORY_PATH);
export const useAddStock = () =>
  useCreate<AddStockInput, InventoryItem>(INVENTORY_PATH, [inventoryKey, ['materials']]);
