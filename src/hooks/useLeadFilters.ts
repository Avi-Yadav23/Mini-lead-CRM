'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

export function useLeadFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const status = searchParams.get('status') || '';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || '';
  const order = (searchParams.get('order') || 'asc') as 'asc' | 'desc';

  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, pathname, router]
  );

  const setSort = useCallback(
    (field: string, direction: 'asc' | 'desc') => {
      const params = new URLSearchParams(searchParams.toString());
      if (field) {
        params.set('sort', field);
        params.set('order', direction);
      } else {
        params.delete('sort');
        params.delete('order');
      }
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, pathname, router]
  );

  return {
    status,
    q,
    sort,
    order,
    setFilter,
    setSort,
  };
}
