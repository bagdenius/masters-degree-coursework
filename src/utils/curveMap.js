import {
  curveMonotoneX,
  curveLinear,
  curveCatmullRom,
  curveBasis,
  curveCardinal,
} from 'd3-shape';

export const curveMap = {
  monotoneX: curveMonotoneX,
  linear: curveLinear,
  catmullRom: curveCatmullRom.alpha(0.5),
  basis: curveBasis,
  cardinal: curveCardinal,
};
