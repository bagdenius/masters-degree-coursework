import { useEffect, useRef } from 'react';

export function CustomScatterPoint({ cx, cy, fill, onAnimationEnd }) {
  const pointRef = useRef(null);
  const first = useRef(true);

  useEffect(() => {
    if (!first.current) {
      // 🔥 Забороняємо повторну анімацію
      pointRef.current?.classList.remove('animated-point');
    }
  });

  const handleEnd = (e) => {
    if (first.current) {
      first.current = false;

      // після завершення першої анімації вимикаємо її
      e.target.classList.remove('animated-point');

      onAnimationEnd && onAnimationEnd();
    }
  };

  return (
    <circle
      ref={pointRef}
      cx={cx}
      cy={cy}
      r={4}
      fill={fill}
      className='animated-point'
      onAnimationEnd={handleEnd}
    />
  );
}
