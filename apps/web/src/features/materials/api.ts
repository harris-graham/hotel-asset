import type { CreateMaterialInput, Material, UpdateMaterialInput } from '@hotel-asset/contracts';
import { useCreate, useList, useRemove, useUpdate } from '../../lib/crud';

export const MATERIALS_PATH = '/materials';
export const materialsKey = ['materials'];

const affected = [materialsKey, ['inventory']];

export const useMaterials = () => useList<Material[]>(materialsKey, MATERIALS_PATH);
export const useUnusedMaterials = () =>
  useList<Material[]>([...materialsKey, 'unused'], `${MATERIALS_PATH}?unused=true`);
export const useCreateMaterial = () => useCreate<CreateMaterialInput, Material>(MATERIALS_PATH, affected);
export const useUpdateMaterial = () => useUpdate<UpdateMaterialInput, Material>(MATERIALS_PATH, affected);
export const useDeleteMaterial = () => useRemove(MATERIALS_PATH, affected);
