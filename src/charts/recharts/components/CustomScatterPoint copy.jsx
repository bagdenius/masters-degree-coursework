export function CustomScatterPoint({ cx, cy, fill, hovered }) {
  return (
    <g>
      {/* Hover glow */}
      {hovered && (
        <circle
          cx={cx}
          cy={cy}
          r={12}
          fill='rgba(34, 211, 238, 0.25)'
          style={{ transition: 'all 0.15s ease-out' }}
        />
      )}

      {/* Actual point */}
      <circle
        cx={cx}
        cy={cy}
        r={4}
        fill={fill}
        style={{ transition: 'all 0.15s ease-out' }}
      />
    </g>
  );
}
