export const axisLabels = {
  // Weather LINE
  temperature: {
    x: 'Date',
    y: 'Temperature (°C)',
  },
  humidity: {
    x: 'Date',
    y: 'Humidity (%)',
  },
  precipitation: {
    x: 'Date',
    y: 'Precipitation (mm)',
  },
  wind: {
    x: 'Date',
    y: 'Wind (kmh)',
  },

  // Weather BAR
  avgTempPerLocation: {
    x: 'Location',
    y: 'Avg Temperature (°C)',
  },
  sumPrecipitationPerDay: {
    x: 'Date',
    y: 'Total Precipitation (mm)',
  },

  // Weather SCATTER
  tempVsHumidity: {
    x: 'Temperature (°C)',
    y: 'Humidity (%)',
  },
  windVsPrecipitation: {
    x: 'Wind Speed (km/h)',
    y: 'Precipitation (mm)',
  },
  tempVsWind: {
    x: 'Temperature (°C)',
    y: 'Wind Speed (km/h)',
  },

  // Taxi BAR
  paymentTypeCount: {
    x: 'Payment Type',
    y: 'Trips',
  },
  avgFarePerPassenger: {
    x: 'Passengers',
    y: 'Fare ($)',
  },
  avgDistancePerPassenger: {
    x: 'Passengers',
    y: 'Distance (km)',
  },

  // Taxi SCATTER
  distanceVsFare: {
    x: 'Distance (km)',
    y: 'Fare ($)',
  },
  distanceVsDuration: {
    x: 'Distance (km)',
    y: 'Duration (min)',
  },
  fareVsDuration: {
    x: 'Fare ($)',
    y: 'Duration (min)',
  },
};
