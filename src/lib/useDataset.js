import { useEffect, useState } from 'react';
import { dataCatalog } from './dataCatalog.js';

export function useDataset(kind, size) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    dataCatalog[kind][size]()
      .then((module) => {
        if (!cancelled) {
          setData(module.default);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Error loading dataset', err);
        if (!cancelled) {
          setData([]);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [kind, size]);

  return { data, loading };
}
