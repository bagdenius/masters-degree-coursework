// WEATHER
import WeatherLineNivo from './weather/WeatherLineNivo';
import WeatherBarNivo from './weather/WeatherBarNivo';
import WeatherScatterNivo from './weather/WeatherScatterNivo';
import WeatherPieNivo from './weather/WeatherPieNivo';

// TAXI
import TaxiScatterNivo from './taxi/TaxiScatterNivo';
import TaxiBarNivo from './taxi/TaxiBarNivo';
import TaxiPieNivo from './taxi/TaxiPieNivo';

export const nivoCharts = {
  weather: {
    line: WeatherLineNivo,
    bar: WeatherBarNivo,
    scatter: WeatherScatterNivo,
    pie: WeatherPieNivo,
  },
  taxi: {
    scatter: TaxiScatterNivo,
    bar: TaxiBarNivo,
    pie: TaxiPieNivo,
  },
};
