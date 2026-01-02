import { formatField } from '../../utils/helpers';

export default function NivoTooltip({ title, fields }) {
  return (
    <div
      style={{
        background: 'rgba(15,23,42,0.95)',
        border: '1px solid #334155',
        borderRadius: 6,
        padding: '8px 10px',
        color: '#e2e8f0',
        fontSize: 13,
        whiteSpace: 'nowrap',
      }}
    >
      {/* Заголовок — якщо є */}
      {title && (
        <div
          style={{
            marginBottom: 6,
            fontWeight: 600,
          }}
        >
          {title}
        </div>
      )}

      {/* Поля */}
      {fields.map((field, i) => {
        const { label, value } = formatField(field);

        return (
          <div key={i} style={{ marginBottom: 4 }}>
            <strong>{label}: </strong>
            <span>{value}</span>
          </div>
        );
      })}
    </div>
  );
}
