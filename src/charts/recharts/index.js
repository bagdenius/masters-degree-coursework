// WEATHER
import WeatherLineRecharts from './weather/WeatherLineRecharts';
import WeatherBarRecharts from './weather/WeatherBarRecharts';
import WeatherScatterRecharts from './weather/WeatherScatterRecharts';
import WeatherPieRecharts from './weather/WeatherPieRecharts';

// TAXI
import TaxiScatterRecharts from './taxi/TaxiScatterRecharts';
import TaxiBarRecharts from './taxi/TaxiBarRecharts';
import TaxiPieRecharts from './taxi/TaxiPieRecharts';

export const rechartsCharts = {
  weather: {
    line: WeatherLineRecharts,
    bar: WeatherBarRecharts,
    scatter: WeatherScatterRecharts,
    pie: WeatherPieRecharts,
  },
  taxi: {
    scatter: TaxiScatterRecharts,
    bar: TaxiBarRecharts,
    pie: TaxiPieRecharts,
  },
};
