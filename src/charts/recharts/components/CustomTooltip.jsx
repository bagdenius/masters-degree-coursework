import { formatField, isValidDateString } from '../../../utils/helpers';

export default function CustomTooltip({ active, payload, labels }) {
  if (!active || !payload || payload.length === 0) return null;

  const p = payload[0].payload;

  const formatDate = (value) => {
    const date = new Date(value);
    if (isNaN(date.getTime())) return value;

    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();

    return `${dd}.${mm}.${yyyy}`;
  };

  const formatNumber = (v) => {
    const num = Number(v);
    if (!Number.isFinite(num)) return v;
    if (Number.isInteger(num)) return num;
    return num.toFixed(1);
  };

  const formatValue = (v) =>
    isValidDateString(v) ? formatDate(v) : formatNumber(v);

  return (
    <div
      style={{
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        border: '1px solid #475569',
        borderRadius: '6px',
        padding: '8px 10px',
        color: '#e2e8f0',
        fontSize: '12px',
      }}
    >
      {/* X field */}
      {labels?.x &&
        p.x !== undefined &&
        (() => {
          const { label, value } = formatField({
            label: labels.x,
            value: formatValue(p.x),
          });
          return (
            <div>
              <b>{label}:</b> {value}
            </div>
          );
        })()}

      {/* Y field */}
      {labels?.y &&
        p.y !== undefined &&
        (() => {
          const { label, value } = formatField({
            label: labels.y,
            value: formatValue(p.y),
          });
          return (
            <div>
              <b>{label}:</b> {value}
            </div>
          );
        })()}

      {/* Additional fields */}
      {Object.keys(p).map((key) => {
        if (key === 'x' || key === 'y') return null;
        if (typeof p[key] === 'object') return null;

        const { label, value } = formatField({
          label: key,
          value: formatValue(p[key]),
        });

        return (
          <div key={key}>
            <b>{label}:</b> {value}
          </div>
        );
      })}
    </div>
  );
}
