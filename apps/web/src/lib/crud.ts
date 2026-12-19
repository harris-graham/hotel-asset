import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { api } from './api-client';

/** Query hooks shared by every feature, so features only declare their endpoint and key. */
export function useList<T>(key: QueryKey, path: string) {
  return useQuery({ queryKey: key, queryFn: () => api.get<T>(path) });
}

export function useCreate<TIn, TOut>(path: string, invalidate: QueryKey[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: TIn) => api.post<TOut>(path, input),
    onSuccess: () => Promise.all(invalidate.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}

export function useUpdate<TIn, TOut>(path: string, invalidate: QueryKey[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: TIn }) => api.patch<TOut>(`${path}/${id}`, input),
    onSuccess: () => Promise.all(invalidate.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}

export function useRemove(path: string, invalidate: QueryKey[]) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`${path}/${id}`),
    onSuccess: () => Promise.all(invalidate.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });
}
