import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { Editor } from '@tinymce/tinymce-react';

const ClauseRichEditor = forwardRef(({ clauses = [], attributes = [], onSaveAll, activeClauseUuid, loading, hasChanges, onHasChangesChange }, ref) => {
  const editorRef = useRef(null);
  const [initialContent, setInitialContent] = useState('');

  // Generate HTML from clauses
  const generateHtml = (clist) => {
    const sorted = [...clist].sort((a, b) => a.index - b.index);
    let html = '';
    sorted.forEach(c => {
      html += `
        <div id="clause-${c.clauseUUID}" class="clause-wrapper" data-uuid="${c.clauseUUID}" style="margin-bottom: 2rem;">
          <h3 class="mceNonEditable" style="background-color: #2a2e39; padding: 10px 16px; border-radius: 6px; margin-top: 0; margin-bottom: 12px; border-left: 4px solid #3b82f6; font-size: 1.1rem; color: #e2e8f0; pointer-events: none;">
            ${c.index}. ${c.name}
          </h3>
          <div class="clause-content" data-content-uuid="${c.clauseUUID}" style="padding: 0 12px; min-height: 80px;">
            ${c.text || '<p><br data-mce-bogus="1"></p>'}
          </div>
        </div>
      `;
    });
    return html;
  };

  // Only set initial content when editor is completely empty or clauses reference changes drastically
  // To avoid overwriting user edits, we only update if the number of clauses changes (e.g. added/deleted)
  // or on first load.
  useEffect(() => {
    if (clauses.length > 0 && !hasChanges) {
      setInitialContent(generateHtml(clauses));
    } else if (clauses.length === 0) {
      setInitialContent('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clauses.length]);

  // Scroll to active clause
  useEffect(() => {
    if (editorRef.current && activeClauseUuid) {
      const ed = editorRef.current;
      const el = ed.dom.select(`#clause-${activeClauseUuid}`)[0];
      if (el) {
        // Scroll into view
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Optional: blink effect
        ed.dom.setStyle(el, 'transition', 'background-color 0.5s');
        ed.dom.setStyle(el, 'background-color', 'rgba(59, 130, 246, 0.2)');
        setTimeout(() => {
          ed.dom.setStyle(el, 'background-color', 'transparent');
        }, 1000);
      }
    }
  }, [activeClauseUuid]);

  useImperativeHandle(ref, () => ({
    renameClause: (uuid, index, newName) => {
      if (editorRef.current) {
        const el = editorRef.current.dom.select(`#clause-${uuid} h3`)[0];
        if (el) {
          el.innerText = `${index}. ${newName}`;
          if (!hasChanges && onHasChangesChange) onHasChangesChange(true);
        }
      }
    }
  }));

  const handleEditorChange = () => {
    if (!hasChanges && onHasChangesChange) onHasChangesChange(true);
  };

  const insertAttribute = (attrName) => {
    if (editorRef.current) {
      editorRef.current.insertContent(`{{${attrName}}}`);
    }
  };

  const parseAndSave = () => {
    if (!editorRef.current) return;

    const body = editorRef.current.getBody();
    const wrappers = body.querySelectorAll('.clause-wrapper');

    const updates = [];
    wrappers.forEach(wrap => {
      const uuid = wrap.getAttribute('data-uuid');
      const contentDiv = wrap.querySelector('.clause-content');
      if (uuid && contentDiv) {
        const text = contentDiv.innerHTML;
        // Find original to check if it changed
        const orig = clauses.find(c => c.clauseUUID === uuid);
        if (orig && orig.text !== text) {
          updates.push({ uuid, payload: { ...orig, text } });
        }
      }
    });

    onSaveAll(updates);
  };

  if (clauses.length === 0 && !loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '400px', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)', color: 'var(--text-muted)' }}>
        <p>No hay cláusulas en este documento. Crea una desde el menú lateral.</p>
      </div>
    );
  }

  return (
    <div className="clause-rich-editor anim-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--bg-card)', borderRadius: '12px', border: '1px solid var(--border-glass)', padding: '1rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Documento Completo</h3>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {attributes.length > 0 && (
            <div className="dropdown-container">
              <select
                className="form-input"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', backgroundColor: 'var(--bg-glass)', cursor: 'pointer', minWidth: '180px' }}
                onChange={(e) => {
                  if (e.target.value) {
                    insertAttribute(e.target.value);
                    e.target.value = '';
                  }
                }}
              >
                <option value="">+ Insertar Atributo</option>
                {attributes.map((attr, i) => (
                  <option key={i} value={attr.name}>{attr.name}</option>
                ))}
              </select>
            </div>
          )}

          <button
            className="btn btn-primary"
            onClick={parseAndSave}
            disabled={loading || !hasChanges}
          >
            {loading ? <span className="spinner spinner-sm" /> : '💾 Guardar Cambios'}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, minHeight: '600px', border: '1px solid var(--border-glass)', borderRadius: '8px', overflow: 'hidden' }}>
        <Editor
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          onInit={(evt, editor) => { editorRef.current = editor; }}
          initialValue={initialContent}
          onEditorChange={handleEditorChange}
          init={{
            license_key: 'gpl',
            height: '100%',
            menubar: false,
            plugins: [
              'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
              'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
              'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount', 'noneditable'
            ],
            toolbar: 'undo redo | blocks | ' +
              'bold italic forecolor | alignleft aligncenter ' +
              'alignright alignjustify | bullist numlist outdent indent | ' +
              'removeformat',
            content_style: 'body { font-family: "Inter", "Roboto", sans-serif; font-size:15px; background-color: #1a1d24; color: #e2e8f0; line-height: 1.6; }',
            skin: 'oxide-dark',
            content_css: 'dark',
            resize: false,
            noneditable_class: 'mceNonEditable',
            setup: (editor) => {
              // Prevent users from deleting the clause wrapper entirely if they hit backspace too hard
              editor.on('keydown', (e) => {
                if (e.key === 'Backspace' || e.key === 'Delete') {
                  const node = editor.selection.getNode();
                  if (node.classList.contains('mceNonEditable') || node.classList.contains('clause-wrapper')) {
                    e.preventDefault();
                  }
                }
              });
            }
          }}
        />
      </div>
    </div>
  );
});

export default ClauseRichEditor;
