import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTemplates } from '../hooks/useTemplates';
import TemplateForm from '../components/templates/TemplateForm';
import Loader from '../components/common/Loader';
import EmptyState from '../components/common/EmptyState';

export default function TemplatesPage() {
  const navigate = useNavigate();
  const { clientId } = useAuth();
  const { templates, loading, fetchByClient, createTemplate, deleteTemplate } = useTemplates();
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState('');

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
          <h1>Plantillas de contratos</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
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
        <div className="anim-fade-in" style={{ overflowX: 'auto', backgroundColor: 'var(--bg-glass)', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-glass)', backgroundColor: 'rgba(0,0,0,0.2)' }}>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Nombre de Plantilla</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)' }}>Cláusulas</th>
                <th style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-muted)', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.templateUUID} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background-color 0.2s' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.03)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                  <td style={{ padding: '1rem', fontWeight: 500 }}>{t.name}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      📜 {t.clauses?.length || 0} cl.
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger-color)', fontSize: '1rem' }} title="Eliminar plantilla" onClick={() => navigate(`/templates/${t.templateUUID}`)} disabled={deleting}>
                        👁️
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '0.4rem', color: 'var(--danger-color)', fontSize: '1rem' }} title="Eliminar plantilla" onClick={() => handleDelete(t.templateUUID, t.name)} disabled={deleting}>
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
