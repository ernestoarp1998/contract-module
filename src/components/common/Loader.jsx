export default function Loader({ text = 'Cargando...', size = 'md' }) {
  return (
    <div className="loader-container">
      <div className={`spinner ${size === 'sm' ? 'spinner-sm' : ''}`} />
      {text && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{text}</p>}
    </div>
  );
}
