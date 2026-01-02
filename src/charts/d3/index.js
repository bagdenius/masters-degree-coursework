import WeatherLineD3 from './weather/WeatherLineD3';
import WeatherScatterD3 from './weather/WeatherScatterD3';
import WeatherBarD3 from './weather/WeatherBarD3';
import WeatherPieD3 from './weather/WeatherPieD3';

import TaxiBarD3 from './taxi/TaxiBarD3';
import TaxiPieD3 from './taxi/TaxiPieD3';
import TaxiScatterD3 from './taxi/TaxiScatterD3';

export const d3Charts = {
  weather: {
    line: WeatherLineD3,
    scatter: WeatherScatterD3,
    bar: WeatherBarD3,
    pie: WeatherPieD3,
  },
  taxi: {
    bar: TaxiBarD3,
    pie: TaxiPieD3,
    scatter: TaxiScatterD3,
  },
};
