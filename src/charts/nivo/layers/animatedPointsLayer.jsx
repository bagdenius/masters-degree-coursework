export default function AnimatedPointsLayer(props) {
  const { points } = props;

  return (
    <g className='animated-points-layer'>
      {points.map((pt) => (
        <circle
          key={pt.id}
          cx={pt.x}
          cy={pt.y}
          r={5}
          fill={pt.color}
          stroke='#0f172a'
          strokeWidth={2}
          className='animated-point'
        />
      ))}
    </g>
  );
}
