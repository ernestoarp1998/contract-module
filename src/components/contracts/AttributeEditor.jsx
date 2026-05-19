const STATES = ['DRAFT', 'ACTIVE', 'SIGNED', 'PENDING', 'EXPIRED', 'CANCELLED'];

const PREDEFINED_ATTRS = ['Nombre', 'DNI / Pasaporte', 'Dirección', 'Teléfono', 'Email', 'Fecha', 'Ciudad', 'Monto / Precio'];

export default function AttributeEditor({ attributes, onChange }) {
  const handleSelect = (e) => {
    const val = e.target.value;
    if (!val) return;
    
    if (val === 'CUSTOM') {
      onChange([...attributes, { name: '', value: '' }]);
    } else {
      if (!attributes.find(a => a.name === val)) {
        onChange([...attributes, { name: val, value: '' }]);
      }
    }
    e.target.value = '';
  };

  const remove = (i) => onChange(attributes.filter((_, idx) => idx !== i));
  const update = (i, key, val) => {
    const next = attributes.map((a, idx) => idx === i ? { ...a, [key]: val } : a);
    onChange(next);
  };

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {attributes.map((attr, i) => {
          const isPredefined = PREDEFINED_ATTRS.includes(attr.name);
          return (
            <div key={i} className="attribute-row">
              <input
                className="form-input"
                placeholder="Nombre del atributo"
                value={attr.name}
                readOnly={isPredefined}
                onChange={(e) => update(i, 'name', e.target.value)}
                style={isPredefined ? { backgroundColor: 'var(--bg-secondary)', color: 'var(--text-muted)' } : {}}
              />
              <input
                className="form-input"
                placeholder="Valor"
                value={attr.value}
                onChange={(e) => update(i, 'value', e.target.value)}
              />
              <button 
                className="btn-icon" 
                style={{ color: 'var(--accent-red)', borderColor: 'rgba(239,68,68,0.2)' }} 
                onClick={() => remove(i)} 
                title="Eliminar atributo"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
      
      <div style={{ marginTop: '0.75rem', maxWidth: '300px' }}>
        <select className="form-select" onChange={handleSelect} defaultValue="">
          <option value="" disabled>➕ Añadir Atributo...</option>
          <optgroup label="Predefinidos">
            {PREDEFINED_ATTRS.map(pa => (
              <option key={pa} value={pa} disabled={attributes.some(a => a.name === pa)}>{pa}</option>
            ))}
          </optgroup>
        </select>
      </div>
    </div>
  );
}

export { STATES };
