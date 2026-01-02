import { line } from 'd3-shape';
import { curveMap } from '../../../utils/curveMap';

export default function AnimatedLinesLayer(props) {
  const { series, xScale, yScale, curve, chartId } = props;
  const curveFactory = curveMap[curve] || curveMap.linear;

  return (
    <g className='animated-lines-layer'>
      {series.map((serie) => {
        const lineGen = line()
          .x((d) => xScale(d.data.x))
          .y((d) => yScale(d.data.y))
          .curve(curveFactory);

        const dPath = lineGen(serie.data);

        return (
          <path
            key={serie.id}
            d={dPath}
            stroke={serie.color}
            strokeWidth={2}
            fill='none'
            className='animated-line'
            ref={(el) => {
              if (!el) return;

              // 🔥 ДИНАМІЧНА ДОВЖИНА ЛІНІЇ
              const length = el.getTotalLength();
              el.style.strokeDasharray = length;
              el.style.strokeDashoffset = length;

              // 🔥 Включає CSS-анімацію
              el.style.animation = 'draw-line 1.5s ease-out forwards';

              // 🔥 Кінець анімації → передати afterAnimations
              el.addEventListener('animationend', () => {
                const handler = window.__chartAnimationEndHandlers?.[chartId];
                handler && handler();
              });
            }}
          />
        );
      })}
    </g>
  );
}
