import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contractService } from '../api/contractService';
import { useToast } from '../context/ToastContext';
import html2pdf from 'html2pdf.js';
import Badge from '../components/common/Badge';
import ClauseList from '../components/clauses/ClauseList';
import ContractForm from '../components/contracts/ContractForm';
import Loader from '../components/common/Loader';

export default function ContractDetailPage() {
  const { uuid } = useParams();
  const navigate = useNavigate();
  const { success, error: toastErr } = useToast();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setContract(await contractService.getById(uuid)); }
    catch (e) { toastErr('Error', e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [uuid]);

  const handleAddClause = async (form) => {
    setSaving(true);
    try {
      await contractService.addClause(uuid, form);
      success('Cláusula agregada', `"${form.name}" añadida al contrato.`);
      await load();
      setAddOpen(false);
    } catch (e) { toastErr('Error', e.message); }
    finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true);
    try {
      const updated = await contractService.update(uuid, form);
      setContract(updated);
      success('Contrato actualizado', `#${updated.contractNumber} guardado.`);
      setEditOpen(false);
    } catch (e) { toastErr('Error', e.message); }
    finally { setSaving(false); }
  };

  const exportToPDF = () => {
    if (!contract || !contract.clauses) return;

    const sorted = [...contract.clauses].sort((a, b) => a.index - b.index);

    let htmlContent = `
      <div style="font-family: Arial, sans-serif; font-size: 11pt; color: #000; line-height: 1.5; padding: 10px;">
        <h1 style="text-align: center; font-size: 16pt; margin-bottom: 30px;">
          Contrato N° ${contract.contractNumber}
        </h1>
    `;

    sorted.forEach(c => {
      htmlContent += `
        <div style="margin-bottom: 24px;">
          <h3 style="text-align: center; font-size: 12pt; margin-bottom: 12px; font-weight: bold; text-transform: uppercase;">
            ${c.index}. ${c.name}
          </h3>
          <div style="text-align: justify;">
            ${c.text || ''}
          </div>
        </div>
      `;
    });

    htmlContent += `</div>`;

    // Replace attributes
    if (contract.attributes && contract.attributes.length > 0) {
      contract.attributes.forEach(attr => {
        if (attr.value) {
          const regex = new RegExp(`\\{\\{${attr.name}\\}\\}`, 'g');
          htmlContent = htmlContent.replace(regex, `<strong>${attr.value}</strong>`);
        }
      });
    }

    const element = document.createElement('div');
    element.innerHTML = htmlContent;

    const opt = {
      margin: [20, 15, 20, 15],
      filename: `Contrato_${contract.contractNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save();
  };

  if (loading) return <Loader text="Cargando contrato..." />;
  if (!contract) return null;

  return (
    <div className="page-container anim-fade-in">
      <button className="back-btn" onClick={() => navigate('/contracts')}>← Volver a Contratos</button>

      <div className="detail-hero">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '2rem' }}>📑</span>
              <h1 style={{ fontSize: '1.75rem' }}>#{contract.contractNumber}</h1>
              <Badge label={contract.state || 'N/A'} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="card-chip">🏢 Cliente: {contract.clientId}</span>
              {contract.supplierCustomerId && <span className="card-chip">🤝 Proveedor: {contract.supplierCustomerId}</span>}
              <span className="card-chip">📜 {contract.clauses?.length || 0} cláusulas</span>
              <span className="card-chip">🏷 {contract.attributes?.length || 0} atributos</span>
            </div>
            <div className="uuid-tag" style={{ marginTop: '0.75rem' }}>🔑 {contract.contractUUID}</div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexDirection: 'column', alignItems: 'flex-end' }}>
            <button className="btn" style={{ backgroundColor: 'var(--success-color)', color: '#fff' }} onClick={exportToPDF}>
              📄 Descargar PDF
            </button>
            <button className="btn btn-ghost" onClick={() => setEditOpen(true)}>
              ✏️ Editar Contrato
            </button>
          </div>
        </div>
      </div>

      {contract.attributes?.length > 0 && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div className="section-title">
            <h3>🏷 Atributos</h3>
            <span className="count-chip">{contract.attributes.length}</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.5rem' }}>
            {contract.attributes.map((attr, i) => (
              <div key={i} style={{ background: 'var(--bg-glass)', border: '1px solid var(--border-glass)', borderRadius: '8px', padding: '0.625rem 1rem' }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{attr.name}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', marginTop: '0.2rem', fontWeight: 500 }}>{attr.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ClauseList
        clauses={contract.clauses || []}
        attributes={contract.attributes || []}
        onAddClause={handleAddClause}
        addLoading={saving}
      />

      <ContractForm
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSave={handleUpdate}
        initial={contract}
        loading={saving}
      />
    </div>
  );
}
