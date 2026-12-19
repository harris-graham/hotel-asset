import type { CreateLocationInput, Location, UpdateLocationInput } from '@hotel-asset/contracts';
import { useCreate, useList, useRemove, useUpdate } from '../../lib/crud';

export const LOCATIONS_PATH = '/locations';
export const locationsKey = ['locations'];

// Inventory rows embed their location, so they must refresh too.
const affected = [locationsKey, ['inventory']];

export const useLocations = () => useList<Location[]>(locationsKey, LOCATIONS_PATH);
export const useCreateLocation = () => useCreate<CreateLocationInput, Location>(LOCATIONS_PATH, affected);
export const useUpdateLocation = () => useUpdate<UpdateLocationInput, Location>(LOCATIONS_PATH, affected);
export const useDeleteLocation = () => useRemove(LOCATIONS_PATH, affected);
