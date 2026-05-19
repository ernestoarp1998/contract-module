import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Editor } from '@tinymce/tinymce-react';

// ─── Popover flotante ────────────────────────────────────────────────────────
const AttributePopover = ({ popover, onConfirm, onClose }) => {
  const inputRef = useRef(null);
  const [value, setValue] = useState(popover.value);

  useEffect(() => {
    setValue(popover.value);
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [popover.attrName]);

  const confirm = () => onConfirm(value.trim());

  return (
    <div
      onMouseDown={e => e.stopPropagation()}
      style={{
        position: 'fixed',
        left: Math.min(popover.x, window.innerWidth - 300),
        top: popover.y,
        zIndex: 99999,
        background: '#fff',
        border: '1.5px solid #3b82f6',
        borderRadius: '10px',
        padding: '10px 12px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        minWidth: '260px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {popover.attrName}
        </span>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.1rem', lineHeight: 1 }}
        >×</button>
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') confirm();
          if (e.key === 'Escape') onClose();
        }}
        placeholder={`Escribe el valor para "${popover.attrName}"`}
        style={{
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          padding: '7px 10px',
          fontSize: '0.9rem',
          outline: 'none',
          color: '#0f172a',
          width: '100%',
          boxSizing: 'border-box',
        }}
      />
      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
        <button
          onClick={onClose}
          style={{ padding: '5px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontSize: '0.82rem' }}
        >Cancelar</button>
        <button
          onClick={confirm}
          style={{ padding: '5px 14px', borderRadius: '6px', border: 'none', background: '#3b82f6', color: '#fff', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}
        >✓ Aplicar</button>
      </div>
    </div>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const buildChipHtml = (attrName, value = '') => {
  const safeAttr = attrName.replace(/"/g, '&quot;');
  const safeVal = value.replace(/"/g, '&quot;');
  const label = value
    ? `<span class="chip-val">${value}</span>`
    : `<span class="chip-placeholder">${attrName}</span>`;

  return (
    `<span class="inline-attribute mceNonEditable${value ? ' has-value' : ''}" ` +
    `data-attribute="${safeAttr}" data-value="${safeVal}" contenteditable="false">` +
    `${label}` +
    `<span class="chip-delete" contenteditable="false" title="Eliminar">✕</span>` +
    `</span>`
  ).trim();
};

// ─── Componente principal ────────────────────────────────────────────────────
const ClauseRichEditor = forwardRef(({
  clauses = [], attributes = [], onSaveAll,
  activeClauseUuid, loading, hasChanges, onHasChangesChange, onDownload
}, ref) => {
  const editorRef = useRef(null);
  const popoverRef = useRef(null);
  const [initialContent, setInitialContent] = useState('');
  const [popover, setPopover] = useState(null);

  // ── Generar HTML del documento ────────────────────────────────────────────
  const generateHtml = (clist) => {
    const sorted = [...clist].sort((a, b) => a.index - b.index);
    return sorted.map(c => {
      const rawText = c.text.replace(/\{\{([^}]+)\}\}/g, (_, name) => {
        const clean = name.trim();
        const found = attributes.find(a => a.name === clean);
        return buildChipHtml(clean, found?.value || '');
      });

      return `
        <div id="clause-${c.clauseUUID}" class="clause-wrapper" data-uuid="${c.clauseUUID}" style="margin-bottom:2rem">
          <h3 class="mceNonEditable" style="background:#f1f5f9;padding:10px 16px;border-radius:6px;margin:0 0 12px;border-left:4px solid #3b82f6;font-size:1.1rem;color:#0f172a">
            ${c.index}. ${c.name}
          </h3>
          <div class="clause-content" data-content-uuid="${c.clauseUUID}" style="padding:0 12px;min-height:80px">
            ${rawText}
          </div>
        </div>`;
    }).join('');
  };

  // ── Efectos ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (clauses.length > 0 && !hasChanges) setInitialContent(generateHtml(clauses));
    else if (clauses.length === 0) setInitialContent('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clauses.length]);

  useEffect(() => {
    if (!editorRef.current || !activeClauseUuid) return;
    const ed = editorRef.current;
    const el = ed.dom.select(`#clause-${activeClauseUuid}`)[0];
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    ed.dom.setStyle(el, 'transition', 'background-color 0.5s');
    ed.dom.setStyle(el, 'background-color', 'rgba(59,130,246,0.15)');
    setTimeout(() => ed.dom.setStyle(el, 'background-color', 'transparent'), 1000);
  }, [activeClauseUuid]);

  // Cerrar popover al hacer clic fuera
  useEffect(() => {
    if (!popover) return;
    const handler = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) setPopover(null);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [popover]);

  // ── Imperative handle ─────────────────────────────────────────────────────
  useImperativeHandle(ref, () => ({
    renameClause: (uuid, index, newName) => {
      if (!editorRef.current) return;
      const el = editorRef.current.dom.select(`#clause-${uuid} h3`)[0];
      if (el) {
        el.innerText = `${index}. ${newName}`;
        if (!hasChanges && onHasChangesChange) onHasChangesChange(true);
      }
    }
  }));

  // ── Acciones ──────────────────────────────────────────────────────────────
  const markChanged = () => { if (!hasChanges && onHasChangesChange) onHasChangesChange(true); };

  const insertAttribute = (attrName) => {
    editorRef.current?.insertContent(buildChipHtml(attrName, ''));
  };

  const handlePopoverConfirm = (value) => {
    const chip = popover?.element;
    if (!chip) return;

    chip.setAttribute('data-value', value);

    // Actualizar label dentro del chip
    const label = chip.querySelector('.chip-val, .chip-placeholder');
    if (label) {
      if (value) {
        label.className = 'chip-val';
        label.textContent = value;
        chip.classList.add('has-value');
      } else {
        label.className = 'chip-placeholder';
        label.textContent = chip.getAttribute('data-attribute');
        chip.classList.remove('has-value');
      }
    }

    editorRef.current?.nodeChanged();
    markChanged();
    setPopover(null);
  };

  const parseAndSave = () => {
    if (!editorRef.current) return;
    const wrappers = editorRef.current.getBody().querySelectorAll('.clause-wrapper');
    const updates = [];
    wrappers.forEach(wrap => {
      const uuid = wrap.getAttribute('data-uuid');
      const contentDiv = wrap.querySelector('.clause-content');
      if (!uuid || !contentDiv) return;
      const text = contentDiv.innerHTML;
      const orig = clauses.find(c => c.clauseUUID === uuid);
      if (orig && orig.text !== text) updates.push({ uuid, payload: { ...orig, text } });
    });
    onSaveAll(updates);
  };

  // ── CSS para los chips (dentro de TinyMCE) ────────────────────────────────
  const chipContentStyle = `
    body { font-family: "Inter","Roboto",sans-serif; font-size:15px; background:#fff; color:#0f172a; line-height:1.6; }

    .inline-attribute {
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
      border: 1.5px solid #3b82f6 !important;
      border-radius: 6px !important;
      padding: 1px 6px 1px 8px !important;
      margin: 0 2px !important;
      background: #eff6ff !important;
      cursor: pointer !important;
      user-select: none !important;
      vertical-align: middle !important;
      white-space: nowrap !important;
      transition: background 0.15s !important;
      font-size: 0.88em !important;
    }
    .inline-attribute:hover {
      background: #dbeafe !important;
    }
    .inline-attribute.has-value {
      border-color: #22c55e !important;
      background: #f0fdf4 !important;
    }
    .inline-attribute.has-value:hover {
      background: #dcfce7 !important;
    }

    .chip-placeholder {
      color: #3b82f6 !important;
      font-style: italic !important;
      font-weight: 500 !important;
    }
    .chip-val {
      color: #15803d !important;
      font-weight: 600 !important;
    }
    .chip-delete {
      color: #94a3b8 !important;
      font-size: 0.75em !important;
      font-weight: bold !important;
      margin-left: 2px !important;
      transition: color 0.1s !important;
    }
    .chip-delete:hover {
      color: #ef4444 !important;
    }
  `;

  // ── Render ────────────────────────────────────────────────────────────────
  if (clauses.length === 0 && !loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '400px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)', color: 'var(--text-muted)' }}>
        <p>No hay cláusulas en este documento. Crea una desde el menú lateral.</p>
      </div>
    );
  }

  return (
    <div className="clause-rich-editor anim-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)', padding: '1rem', height: '100%' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Documento Completo</h3>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>

          {/* Selector de atributos */}
          <select
            className="form-input"
            style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', backgroundColor: 'var(--bg-glass)', cursor: 'pointer', minWidth: '180px' }}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) return;
              if (val === 'CUSTOM') {
                const name = window.prompt('Nombre del atributo personalizado:');
                if (name?.trim()) insertAttribute(name.trim());
              } else {
                insertAttribute(val);
              }
              e.target.value = '';
            }}
            defaultValue=""
          >
            <option value="" disabled>➕ Insertar Atributo...</option>
            {attributes.length > 0 && (
              <optgroup label="Definidos en este contrato">
                {attributes.map((a, i) => <option key={i} value={a.name}>{a.name}</option>)}
              </optgroup>
            )}
            <optgroup label="Predefinidos">
              {['Nombre', 'DNI / Pasaporte', 'Dirección', 'Teléfono', 'Email', 'Fecha', 'Ciudad', 'Monto / Precio'].map((p, i) =>
                <option key={i} value={p}>{p}</option>
              )}
            </optgroup>
            <optgroup label="Otros">
              <option value="CUSTOM">✏️ Personalizado...</option>
            </optgroup>
          </select>

          {onDownload && (
            <button className="btn" style={{ backgroundColor: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={onDownload}>
              📄 Descargar PDF
            </button>
          )}
          <button className="btn btn-primary" onClick={parseAndSave} disabled={loading || !hasChanges}>
            {loading ? <span className="spinner spinner-sm" /> : '💾 Guardar Cambios'}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div style={{ flex: 1, minHeight: '600px', border: '1px solid var(--border-glass)', borderRadius: '8px', overflow: 'hidden' }}>
        <Editor
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          onInit={(_, editor) => { editorRef.current = editor; }}
          initialValue={initialContent}
          onEditorChange={markChanged}
          init={{
            license_key: 'gpl',
            height: '100%',
            menubar: false,
            extended_valid_elements: 'span[*]',
            plugins: ['advlist', 'autolink', 'lists', 'link', 'charmap', 'preview', 'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount', 'noneditable'],
            toolbar: 'undo redo | blocks | bold italic forecolor | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | removeformat',
            content_style: chipContentStyle,
            skin: 'oxide',
            content_css: 'default',
            resize: false,
            noneditable_editable_class: 'mceEditable',

            setup: (editor) => {

              // ── Protección Backspace/Delete ──────────────────────────────
              editor.on('keydown', (e) => {
                if (e.key !== 'Backspace' && e.key !== 'Delete') return;
                const node = editor.selection.getNode();

                if (node.classList?.contains('mceNonEditable') || node.classList?.contains('clause-wrapper')) {
                  e.preventDefault(); return;
                }

                // Proteger borrado accidental del chip desde fuera
                const rng = editor.selection.getRng();
                if (rng.collapsed) {
                  if (e.key === 'Backspace') {
                    let prev = rng.startContainer.previousSibling;
                    if (!prev && rng.startOffset === 0)
                      prev = rng.startContainer.parentElement?.previousSibling;
                    if (prev?.classList?.contains('inline-attribute')) { e.preventDefault(); return; }
                  }
                  if (e.key === 'Delete') {
                    let next = rng.startContainer.nextSibling;
                    if (!next && rng.startOffset === rng.startContainer.nodeValue?.length)
                      next = rng.startContainer.parentElement?.nextSibling;
                    if (next?.classList?.contains('inline-attribute')) { e.preventDefault(); return; }
                  }
                }
              });

              // ── Clicks en chips ──────────────────────────────────────────
              editor.on('mousedown', (e) => {
                const isDelete = e.target.classList?.contains('chip-delete')
                  || e.target.closest?.('.chip-delete');

                // Borrar chip
                if (isDelete) {
                  const chip = e.target.closest('.inline-attribute');
                  if (chip) {
                    editor.undoManager.transact(() => chip.remove());
                    editor.nodeChanged();
                    markChanged();
                    setPopover(null);
                  }
                  e.preventDefault();
                  return;
                }

                // Abrir popover para editar valor
                const chip = e.target.classList?.contains('inline-attribute')
                  ? e.target
                  : e.target.closest?.('.inline-attribute');

                if (chip) {
                  e.preventDefault();
                  const iframeRect = editor.iframeElement.getBoundingClientRect();
                  const chipRect = chip.getBoundingClientRect();
                  setPopover({
                    x: iframeRect.left + chipRect.left,
                    y: iframeRect.top + chipRect.bottom + 8,
                    element: chip,
                    attrName: chip.getAttribute('data-attribute'),
                    value: chip.getAttribute('data-value') || '',
                  });
                }
              });
            }
          }}
        />
      </div>

      {/* Popover flotante */}
      {popover && (
        <div ref={popoverRef}>
          <AttributePopover
            popover={popover}
            onConfirm={handlePopoverConfirm}
            onClose={() => setPopover(null)}
          />
        </div>
      )}
    </div>
  );
});

export default ClauseRichEditor;