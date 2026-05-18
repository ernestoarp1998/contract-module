import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { templateService } from '../api/templateService';
import { useToast } from '../context/ToastContext';
import ClauseList from '../components/clauses/ClauseList';
import TemplateForm from '../components/templates/TemplateForm';
import Loader from '../components/common/Loader';

export default function TemplateDetailPage() {
  const { uuid } = useParams();
  const navigate  = useNavigate();
  const { success, error: toastErr } = useToast();
  const [template, setTemplate]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [addOpen, setAddOpen]     = useState(false);
  const [editOpen, setEditOpen]   = useState(false);
  const [saving, setSaving]       = useState(false);

  const load = async () => {
    setLoading(true);
    try { setTemplate(await templateService.getById(uuid)); }
    catch (e) { toastErr('Error', e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [uuid]);

  const handleAddClause = async (form) => {
    setSaving(true);
    try {
      await templateService.addClause(uuid, form);
      success('Cláusula agregada', `"${form.name}" añadida al template.`);
      await load();
      setAddOpen(false);
    } catch (e) { toastErr('Error', e.message); }
    finally { setSaving(false); }
  };

  const handleUpdateTemplate = async (form) => {
    setSaving(true);
    try {
      const updated = await templateService.update(uuid, form);
      setTemplate(updated);
      success('Template actualizado', `"${updated.name}" guardado.`);
      setEditOpen(false);
    } catch (e) { toastErr('Error', e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <Loader text="Cargando template..." />;
  if (!template) return null;

  return (
    <div className="page-container anim-fade-in">
      <button className="back-btn" onClick={() => navigate('/templates')}>← Volver a Templates</button>

      <div className="detail-hero">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '2rem' }}>📄</div>
              <h1 style={{ fontSize: '1.75rem' }}>{template.name}</h1>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="card-chip">🏢 {template.clientId}</span>
              <span className="card-chip">📜 {template.clauses?.length || 0} cláusulas</span>
            </div>
            <div className="uuid-tag" style={{ marginTop: '0.75rem' }}>🔑 {template.templateUUID}</div>
          </div>
          <button className="btn btn-ghost" onClick={() => setEditOpen(true)}>✏️ Editar Template</button>
        </div>
      </div>

      <ClauseList
        clauses={template.clauses || []}
        onAddClause={handleAddClause}
        addLoading={saving}
      />

      <TemplateForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdateTemplate}
        initial={template}
        loading={saving}
      />
    </div>
  );
}
