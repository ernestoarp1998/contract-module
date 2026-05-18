const STATE_MAP = {
  ACTIVE:   'green',  ACTIVO:  'green',
  DRAFT:    'amber',  BORRADOR:'amber',
  SIGNED:   'blue',   FIRMADO: 'blue',
  EXPIRED:  'red',    VENCIDO: 'red',
  PENDING:  'amber',  PENDIENTE:'amber',
  CANCELLED:'red',    CANCELADO:'red',
};

export default function Badge({ label }) {
  const color = STATE_MAP[String(label).toUpperCase()] || 'gray';
  return <span className={`badge badge-${color}`}>{label}</span>;
}
