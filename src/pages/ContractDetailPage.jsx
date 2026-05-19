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

  const load = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try { setContract(await contractService.getById(uuid)); }
    catch (e) { toastErr('Error', e.message); }
    finally { if (showLoader) setLoading(false); }
  };

  useEffect(() => { load(true); }, [uuid]);

  const handleAddClause = async (form) => {
    setSaving(true);
    try {
      await contractService.addClause(uuid, form);
      success('Cláusula agregada', `"${form.name}" añadida al contrato.`);
      await load(false);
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

    // 1. Reemplazar placeholders heredados de texto plano tipo {{Nombre}} si aún existen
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

    // 2. Limpiar y formatear los nuevos inputs dinámicos e interactivos (.inline-attribute)
    const inlineAttrs = element.querySelectorAll('.inline-attribute');
    inlineAttrs.forEach(el => {
      const valText = (el.getAttribute('data-value') || el.querySelector('.chip-val')?.textContent || '').trim();

      if (valText) {
        // Reemplazar el contenedor por el texto en negrita
        const strong = document.createElement('strong');
        strong.textContent = valText;
        el.replaceWith(strong);
      } else {
        // Si está vacío, mostrar una línea subrayada con el nombre del atributo entre paréntesis
        const attrName = el.getAttribute('data-attribute') || '______';
        const emptyLine = document.createElement('span');
        emptyLine.style.borderBottom = '1px solid #000';
        emptyLine.style.padding = '0 10px';
        emptyLine.style.margin = '0 4px';
        emptyLine.style.fontStyle = 'italic';
        emptyLine.textContent = `(${attrName})`;
        el.replaceWith(emptyLine);
      }
    });

    // 3. Remover cualquier residuo de cruces de eliminación
    const deletes = element.querySelectorAll('.chip-delete');
    deletes.forEach(d => d.remove());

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

      <ClauseList
        clauses={contract.clauses || []}
        attributes={contract.attributes || []}
        onAddClause={handleAddClause}
        addLoading={saving}
        onDownload={exportToPDF}
        onRefresh={() => load(false)}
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
