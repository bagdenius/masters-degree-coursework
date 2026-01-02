export const LIBRARIES = ['recharts', 'nivo', 'd3'];

export const DATASETS = ['weather', 'taxi'];

export const DATASET_SIZES = ['100', '1000', '10000', '100000', '1000000'];

export const CHART_TYPES = {
  weather: ['line', 'bar', 'scatter', 'pie'],
  taxi: ['scatter', 'bar', 'pie'],
};

export const CHART_SUBTYPES = {
  weather: {
    line: [
      { id: 'temperature', label: 'Temperature over time' },
      { id: 'humidity', label: 'Humidity over time' },
      { id: 'precipitation', label: 'Precipitation over time' },
      { id: 'wind', label: 'Wind speed over time' },
    ],

    bar: [
      { id: 'avgTempPerLocation', label: 'Average temperature per location' },
      { id: 'sumPrecipitationPerDay', label: 'Total precipitation per day' },
    ],

    scatter: [
      { id: 'tempVsHumidity', label: 'Temperature vs Humidity' },
      { id: 'windVsPrecipitation', label: 'Wind speed vs Precipitation' },
      { id: 'tempVsWind', label: 'Temperature vs Wind speed' },
    ],

    pie: [{ id: 'recordsPerLocation', label: 'Records per location' }],
  },

  taxi: {
    scatter: [
      { id: 'distanceVsFare', label: 'Distance vs Fare' },
      { id: 'distanceVsDuration', label: 'Distance vs Duration' },
      { id: 'fareVsDuration', label: 'Fare vs Duration' },
    ],

    bar: [
      { id: 'paymentTypeCount', label: 'Payment type count' },
      { id: 'avgFarePerPassenger', label: 'Average fare per passenger' },
      {
        id: 'avgDistancePerPassenger',
        label: 'Average distance per passenger',
      },
    ],

    pie: [
      { id: 'paymentTypeDistribution', label: 'Payment type distribution' },
      {
        id: 'passengerCountDistribution',
        label: 'Passenger count distribution',
      },
    ],
  },
};
