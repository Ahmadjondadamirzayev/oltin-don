import { useCallback, useEffect, useState } from 'react';
import { api } from '../api';

/** Reusable loading/error/data state for any GET request. */
export function useApiData(path, { immediate = true } = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    setError('');
    try {
      const result = await api.get(path);
      setData(result);
    } catch (err) {
      setError(err.message || '');
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (immediate) load();
  }, [immediate, load]);

  return { data, loading, error, reload: load, setData };
}
