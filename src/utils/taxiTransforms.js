function groupBy(arr, keyFn) {
  return arr.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

function avg(arr, field) {
  return arr.reduce((sum, x) => sum + x[field], 0) / arr.length;
}

// SCATTER
export function transformTaxiScatter(data, subtype) {
  if (subtype === 'distanceVsFare') {
    return data.map((d) => ({ x: d.trip_distance, y: d.fare_amount }));
  }

  if (subtype === 'distanceVsDuration') {
    return data.map((d) => ({ x: d.trip_distance, y: d.duration }));
  }

  if (subtype === 'fareVsDuration') {
    return data.map((d) => ({ x: d.fare_amount, y: d.duration }));
  }

  return [];
}

// BAR
export function transformTaxiBar(data, subtype) {
  if (subtype === 'paymentTypeCount') {
    const groups = groupBy(data, (d) => d.payment_type);

    return Object.entries(groups).map(([paymentType, records]) => ({
      x: paymentType,
      y: records.length,
    }));
  }

  if (subtype === 'avgFarePerPassenger') {
    const groups = groupBy(data, (d) => d.passenger_count);

    return Object.entries(groups).map(([passengers, records]) => ({
      x: passengers,
      y: avg(records, 'fare_amount'),
    }));
  }

  if (subtype === 'avgDistancePerPassenger') {
    const groups = groupBy(data, (d) => d.passenger_count);

    return Object.entries(groups).map(([passengers, records]) => ({
      x: passengers,
      y: avg(records, 'trip_distance'),
    }));
  }

  return [];
}

// PIE
export function transformTaxiPie(data, subtype) {
  if (subtype === 'paymentTypeDistribution') {
    const groups = groupBy(data, (d) => d.payment_type);

    return Object.entries(groups).map(([type, records]) => ({
      name: type,
      value: records.length,
    }));
  }

  if (subtype === 'passengerCountDistribution') {
    const groups = groupBy(data, (d) => d.passenger_count);

    return Object.entries(groups).map(([pass, records]) => ({
      name: `${pass} passengers`,
      value: records.length,
    }));
  }

  return [];
}
