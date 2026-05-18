const STATES = ['DRAFT', 'ACTIVE', 'SIGNED', 'PENDING', 'EXPIRED', 'CANCELLED'];

export default function AttributeEditor({ attributes, onChange }) {
  const add = () => onChange([...attributes, { name: '', value: '' }]);
  const remove = (i) => onChange(attributes.filter((_, idx) => idx !== i));
  const update = (i, key, val) => {
    const next = attributes.map((a, idx) => idx === i ? { ...a, [key]: val } : a);
    onChange(next);
  };

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {attributes.map((attr, i) => (
          <div key={i} className="attribute-row">
            <input
              className="form-input"
              placeholder="Nombre del atributo"
              value={attr.name}
              onChange={(e) => update(i, 'name', e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Valor"
              value={attr.value}
              onChange={(e) => update(i, 'value', e.target.value)}
            />
            <button className="btn-icon" onClick={() => remove(i)} title="Eliminar">✕</button>
          </div>
        ))}
      </div>
      <button className="btn btn-ghost btn-sm" style={{ marginTop: '0.75rem' }} onClick={add}>
        ➕ Añadir Atributo
      </button>
    </div>
  );
}

export { STATES };
