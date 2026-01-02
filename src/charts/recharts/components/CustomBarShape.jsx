export function CustomBarShape(props) {
  const { x, y, width, height, fill, hovered } = props;

  return (
    <g>
      {/* Base bar */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        rx={4}
        ry={4}
        style={{ transition: 'all 0.15s ease-out' }}
      />

      {/* Hover overlay — ледь помітна підсвітка */}
      {hovered && (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={4}
          ry={4}
          fill='rgba(255, 255, 255, 0.3)' // ← ніжне світле виділення
          style={{
            transition: 'all 0.15s ease-out',
          }}
        />
      )}
    </g>
  );
}
