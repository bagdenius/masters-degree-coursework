export const dataCatalog = {
  weather: {
    100: () => import('../data/json/weather_data_first_100.json'),
    1000: () => import('../data/json/weather_data_first_1000.json'),
    10000: () => import('../data/json/weather_data_first_10000.json'),
    100000: () => import('../data/json/weather_data_first_100000.json'),
    1000000: () => import('../data/json/weather_data_first_1000000.json'),
  },
  taxi: {
    100: () => import('../data/json/taxi_trip_data_first_100.json'),
    1000: () => import('../data/json/taxi_trip_data_first_1000.json'),
    10000: () => import('../data/json/taxi_trip_data_first_10000.json'),
    100000: () => import('../data/json/taxi_trip_data_first_100000.json'),
    1000000: () => import('../data/json/taxi_trip_data_first_1000000.json'),
  },
};
