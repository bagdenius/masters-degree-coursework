import { useEffect, useRef, useState } from 'react';

export default function AutoSizer({ children }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;

    const obs = new ResizeObserver((e) => {
      const { width, height } = e[0].contentRect;
      setSize({ width, height });
    });

    obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ width: '100%', height: '100%' }}>
      {size.width > 0 && size.height > 0 ? children(size) : null}
    </div>
  );
}
