import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';

/**
 * Domain type matching the database schema
 */
export interface Domain {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  icon: string;
  priority_weight: number;
  is_default: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Request type for creating a domain
 */
export interface CreateDomainRequest {
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  priority_weight?: number;
  is_default?: boolean;
}

/**
 * Request type for updating a domain
 */
export interface UpdateDomainRequest {
  name?: string;
  slug?: string;
  description?: string | null;
  color?: string;
  icon?: string;
  priority_weight?: number;
  is_default?: boolean;
  is_archived?: boolean;
}

/**
 * API response wrapper
 */
interface ApiResponse<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * Query keys for domains
 */
export const domainQueryKeys = {
  all: ['domains'] as const,
  lists: () => [...domainQueryKeys.all, 'list'] as const,
  list: (filters?: Record<string, unknown>) =>
    filters
      ? [...domainQueryKeys.lists(), filters] as const
      : [...domainQueryKeys.lists()] as const,
  details: () => [...domainQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...domainQueryKeys.details(), id] as const,
};

/**
 * Fetch all domains for the current user
 */
async function fetchDomains(): Promise<Domain[]> {
  const response = await fetch('/api/domains');

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch domains');
  }

  const result: ApiResponse<Domain[]> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  return result.data ?? [];
}

/**
 * Fetch a single domain by ID
 */
async function fetchDomain(id: string): Promise<Domain> {
  const response = await fetch(`/api/domains/${id}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to fetch domain');
  }

  const result: ApiResponse<Domain> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Domain not found');
  }

  return result.data;
}

/**
 * Create a new domain
 */
async function createDomain(data: CreateDomainRequest): Promise<Domain> {
  const response = await fetch('/api/domains', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create domain');
  }

  const result: ApiResponse<Domain> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to create domain');
  }

  return result.data;
}

/**
 * Update a domain
 */
async function updateDomain(id: string, data: UpdateDomainRequest): Promise<Domain> {
  const response = await fetch(`/api/domains/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to update domain');
  }

  const result: ApiResponse<Domain> = await response.json();

  if (result.error) {
    throw new Error(result.error.message);
  }

  if (!result.data) {
    throw new Error('Failed to update domain');
  }

  return result.data;
}

/**
 * Delete a domain
 */
async function deleteDomain(id: string): Promise<void> {
  const response = await fetch(`/api/domains/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to delete domain');
  }
}

/**
 * Hook to fetch all domains
 *
 * @param options - Additional React Query options
 */
export function useDomains(
  options?: Omit<UseQueryOptions<Domain[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: domainQueryKeys.list(),
    queryFn: fetchDomains,
    ...options,
  });
}

/**
 * Hook to fetch a single domain by ID
 *
 * @param id - Domain ID
 * @param options - Additional React Query options
 */
export function useDomain(
  id: string | undefined,
  options?: Omit<UseQueryOptions<Domain, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: domainQueryKeys.detail(id ?? ''),
    queryFn: () => fetchDomain(id!),
    enabled: !!id,
    ...options,
  });
}

/**
 * Hook to create a new domain
 *
 * @param options - Additional mutation options
 */
export function useCreateDomain(
  options?: UseMutationOptions<Domain, Error, CreateDomainRequest>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDomain,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: domainQueryKeys.lists() });
    },
    ...options,
  });
}

/**
 * Hook to update a domain
 *
 * @param options - Additional mutation options
 */
export function useUpdateDomain(
  options?: UseMutationOptions<Domain, Error, { id: string; data: UpdateDomainRequest }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateDomain(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: domainQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: domainQueryKeys.lists() });
    },
    ...options,
  });
}

/**
 * Hook to delete a domain
 *
 * @param options - Additional mutation options
 */
export function useDeleteDomain(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteDomain,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: domainQueryKeys.all });
    },
    ...options,
  });
}
