// перетворення дати у формат YYYY-MM-DD
export function extractDate(dateTimeString) {
  return dateTimeString.split(' ')[0];
}

// групування за ключем
function groupBy(arr, keyFn) {
  return arr.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});
}

// середнє значення
function avg(arr, field) {
  return arr.reduce((s, x) => s + x[field], 0) / arr.length;
}

// сума
function sum(arr, field) {
  return arr.reduce((s, x) => s + x[field], 0);
}

// --- WEATHER TRANSFORMERS ---

export function transformWeatherLine(data, subtype) {
  const mapping = {
    temperature: 'Temperature_C',
    humidity: 'Humidity_pct',
    precipitation: 'Precipitation_mm',
    wind: 'Wind_Speed_kmh',
  };

  const field = mapping[subtype];

  const sorted = [...data].sort(
    (a, b) => new Date(a.Date_Time) - new Date(b.Date_Time)
  );

  return sorted.map((d) => ({
    x: d.Date_Time,
    y: d[field],
  }));
}

export function transformWeatherBar(data, subtype) {
  if (subtype === 'avgTempPerLocation') {
    const groups = groupBy(data, (d) => d.Location);

    return Object.entries(groups)
      .map(([location, records]) => ({
        x: location,
        y: avg(records, 'Temperature_C'),
      }))
      .sort((a, b) => a.x.localeCompare(b.x)); // сортуємо міста для однакового порядку
  }

  if (subtype === 'sumPrecipitationPerDay') {
    const groups = groupBy(data, (d) => extractDate(d.Date_Time));

    return Object.entries(groups)
      .map(([date, records]) => ({
        x: date, // наприклад "2024-03-05"
        y: sum(records, 'Precipitation_mm'),
      }))
      .sort(
        (a, b) =>
          new Date(a.x.replace(' ', 'T')) - new Date(b.x.replace(' ', 'T'))
      ); // 🔥 сортуємо дати
  }

  return [];
}

export function transformWeatherScatter(data, subtype) {
  if (subtype === 'tempVsHumidity') {
    return data.map((d) => ({
      x: d.Temperature_C,
      y: d.Humidity_pct,
    }));
  }

  if (subtype === 'windVsPrecipitation') {
    return data.map((d) => ({
      x: d.Wind_Speed_kmh,
      y: d.Precipitation_mm,
    }));
  }

  if (subtype === 'tempVsWind') {
    return data.map((d) => ({
      x: d.Temperature_C,
      y: d.Wind_Speed_kmh,
    }));
  }

  return [];
}

export function transformWeatherPie(data) {
  const groups = groupBy(data, (d) => d.Location);

  return Object.entries(groups).map(([location, records]) => ({
    name: location,
    value: records.length,
  }));
}
