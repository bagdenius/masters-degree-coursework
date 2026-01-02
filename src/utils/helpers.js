export function formatDate(value) {
  if (typeof value !== 'string') return value;

  // DD.MM.YYYY -> залишаємо як є
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(value)) {
    return value;
  }

  // YYYY-MM-DD або ISO-подібне 2024-02-01T...
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    const [yyyy, mm, dd] = value.slice(0, 10).split('-');
    return `${dd}.${mm}.${yyyy}`;
  }

  // fallback – намагаємось розпарсити Date, якщо щось інше
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;

  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

export function isValidDateString(value) {
  if (typeof value !== 'string') return false;

  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return true; // ISO-like
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(value)) return true; // DD.MM.YYYY
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return true; // YYYY-MM-DD

  return false;
}

// 🔥 Головна універсальна функція форматування
export function formatValue(v) {
  if (v === null || v === undefined) return v;

  // 1) Якщо дата — форматувати як дату
  if (isValidDateString(v)) {
    return formatDate(v);
  }

  // 2) Якщо число
  const num = Number(v);

  if (Number.isFinite(num)) {
    // Якщо ціле
    if (Number.isInteger(num)) return num;
    // Якщо дробове
    return num.toFixed(1);
  }

  // 3) Інакше — текст (не чіпаємо)
  return v;
}

// Повертає label + форматований value (unit підставляє теж)
export function formatField({ label, value }) {
  if (!label) return { label, value };

  const match = label.match(/^(.*?)\s*\((.*?)\)$/);

  if (match) {
    const cleanLabel = match[1];
    const unit = match[2];
    return {
      label: cleanLabel,
      value: `${formatValue(value)} ${unit}`,
    };
  }

  return { label, value: formatValue(value) };
}
