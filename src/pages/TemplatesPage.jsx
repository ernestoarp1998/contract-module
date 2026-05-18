import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTemplates } from '../hooks/useTemplates';
import TemplateCard from '../components/templates/TemplateCard';
import TemplateForm from '../components/templates/TemplateForm';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';

export default function TemplatesPage() {
  const { clientId } = useAuth();
  const { templates, loading, fetchByClient, createTemplate, deleteTemplate } = useTemplates();
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch]     = useState('');

  useEffect(() => { if (clientId) fetchByClient(clientId); }, [clientId]);

  const handleCreate = async (form) => {
    setSaving(true);
    try { await createTemplate(form); setFormOpen(false); }
    finally { setSaving(false); }
  };

  const handleDelete = async (uuid, name) => {
    setDeleting(true);
    try { await deleteTemplate(uuid, name); }
    finally { setDeleting(false); }
  };

  const filtered = templates.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>📄 Templates</h1>
          <p>Plantillas de contratos para el cliente{clientId ? ` ${clientId}` : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            className="form-input"
            placeholder="🔍 Buscar template..."
            style={{ width: 220 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button id="new-template-btn" className="btn btn-purple" onClick={() => setFormOpen(true)}>
            ➕ Nuevo Template
          </button>
        </div>
      </div>

      {loading ? (
        <Loader text="Cargando templates..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="📄"
          title={search ? 'Sin resultados' : 'Sin templates'}
          description={search ? `No hay templates que coincidan con "${search}".` : 'Crea tu primer template para comenzar.'}
          action={!search && <button className="btn btn-purple" onClick={() => setFormOpen(true)}>➕ Crear Template</button>}
        />
      ) : (
        <div className="cards-grid anim-stagger">
          {filtered.map(t => (
            <TemplateCard key={t.templateUUID} template={t} onDelete={handleDelete} deleteLoading={deleting} />
          ))}
        </div>
      )}

      <TemplateForm
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={handleCreate}
        loading={saving}
        defaultClientId={clientId}
      />
    </div>
  );
}
