import type { CreateEntityInput, Entity, UpdateEntityInput } from '@hotel-asset/contracts';
import { useCreate, useList, useRemove, useUpdate } from '../../lib/crud';

export const ENTITIES_PATH = '/entities';
export const entitiesKey = ['entities'];

// Deleting or renaming an entity also changes what the locations list shows.
const affected = [entitiesKey, ['locations']];

export const useEntities = () => useList<Entity[]>(entitiesKey, ENTITIES_PATH);
export const useCreateEntity = () => useCreate<CreateEntityInput, Entity>(ENTITIES_PATH, affected);
export const useUpdateEntity = () => useUpdate<UpdateEntityInput, Entity>(ENTITIES_PATH, affected);
export const useDeleteEntity = () => useRemove(ENTITIES_PATH, affected);
