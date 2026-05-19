import { useState, useEffect, useRef } from 'react';
import ClauseRichEditor from './ClauseRichEditor';
import { useClauses } from '../../hooks/useClauses';
import { useToast } from '../../context/ToastContext';

export default function ClauseList({ clauses, attributes = [], onAddClause, addLoading, onDownload, onRefresh }) {
  const { updateClause, deleteClause, loading: opLoading } = useClauses();
  const { success, error: toastErr } = useToast();
  const [localClauses, setLocalClauses] = useState(clauses || []);
  const [activeClauseUuid, setActiveClauseUuid] = useState(null);
  const [savingAll, setSavingAll] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const [renamingClauseId, setRenamingClauseId] = useState(null);
  const editorComponentRef = useRef(null);

  useEffect(() => {
    // Sync external changes safely (only if lengths differ, meaning added/removed, or first load)
    if (clauses && clauses.length !== localClauses.length) {
      setLocalClauses(clauses);
    } else if (JSON.stringify(clauses) !== JSON.stringify(localClauses) && localClauses.length === 0) {
      setLocalClauses(clauses || []);
    }
  }, [clauses, localClauses]);

  const sorted = [...localClauses].sort((a, b) => a.index - b.index);

  const handleSaveAll = async (updates) => {
    if (updates.length === 0) {
      success('Sin cambios', 'No se detectaron modificaciones en las cláusulas.');
      return;
    }

    setSavingAll(true);
    try {
      const promises = updates.map(u => updateClause(u.uuid, u.payload));
      const results = await Promise.all(promises);

      // Update local clauses with the results
      setLocalClauses(prev => prev.map(c => {
        const updated = results.find(r => r.clauseUUID === c.clauseUUID);
        return updated ? updated : c;
      }));

      success('Cambios Guardados', `Se actualizaron ${updates.length} cláusulas correctamente.`);
      setHasChanges(false);
      if (onRefresh) await onRefresh();
    } catch (e) {
      toastErr('Error al guardar', e.message);
    } finally {
      setSavingAll(false);
    }
  };

  const handleAddClick = async () => {
    if (hasChanges) {
      if (!window.confirm("Tienes cambios sin guardar en el editor. ¿Deseas perderlos para crear una nueva cláusula? Si eliges cancelar, guarda tus cambios primero.")) {
        return;
      }
      setHasChanges(false);
    }
    const newIndex = sorted.length > 0 ? sorted[sorted.length - 1].index + 1 : 1;
    const form = { name: `Cláusula ${newIndex}`, text: '<p></p>', index: newIndex };
    await onAddClause(form);
    // After adding, scroll to the newly created one. 
    // The parent updates `clauses`, which updates `localClauses`, which causes a re-render.
    // The new UUID will be at the end.
    setTimeout(() => {
      // Find the one with highest index
      // Since it's async, we might not have the UUID here immediately.
    }, 500);
  };

  const handleDelete = async (uuid, name, e) => {
    e.stopPropagation();
    if (!window.confirm(`¿Seguro que deseas eliminar la cláusula "${name}"? Esta acción se guardará inmediatamente.`)) return;

    await deleteClause(uuid, name);
    setLocalClauses(prev => prev.filter(c => c.clauseUUID !== uuid));
    if (onRefresh) await onRefresh();
  };

  const handleRenameSubmit = async (uuid, index, newName) => {
    if (!newName.trim()) {
      setRenamingClauseId(null);
      return;
    }

    const orig = localClauses.find(c => c.clauseUUID === uuid);
    if (orig && orig.name !== newName) {
      try {
        await updateClause(uuid, { ...orig, name: newName });
        setLocalClauses(prev => prev.map(c => c.clauseUUID === uuid ? { ...c, name: newName } : c));
        if (onRefresh) await onRefresh();
      } catch (e) {
        toastErr("Error al renombrar", e.message);
      }
    }

    setRenamingClauseId(null);
    if (editorComponentRef.current) {
      editorComponentRef.current.renameClause(uuid, index, newName);
    }
  };

  return (
    <div style={{ marginTop: '2rem' }}>
      <div className="section-title">
        <h3>📜 Contenido del Contrato</h3>
        <span className="count-chip">{sorted.length} cláusulas</span>
      </div>

      <div className="anim-fade-in" style={{
        display: 'grid',
        gridTemplateColumns: '280px 1fr',
        gap: '1.5rem',
        alignItems: 'stretch',
        minHeight: '600px'
      }}>
        {/* Left Menu: Index */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          backgroundColor: 'var(--bg-glass)',
          padding: '1rem',
          borderRadius: '12px',
          border: '1px solid var(--border-glass)'
        }}>
          <button
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '0.5rem', justifyContent: 'center' }}
            onClick={handleAddClick}
            disabled={addLoading || opLoading || savingAll}
          >
            ➕ Nueva Cláusula
          </button>

          {sorted.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No hay cláusulas definidas. Haz clic en "Nueva Cláusula" para comenzar.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', overflowY: 'auto', maxHeight: '600px', paddingRight: '0.25rem' }} className="custom-scrollbar">
              {sorted.map(c => {
                const isActive = activeClauseUuid === c.clauseUUID;
                return (
                  <div
                    key={c.clauseUUID}
                    onClick={() => setActiveClauseUuid(c.clauseUUID)}
                    style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: isActive ? 'var(--primary-color)' : 'var(--bg-card)',
                      color: isActive ? '#fff' : 'var(--text-primary)',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      border: `1px solid ${isActive ? 'var(--primary-color)' : 'var(--border-glass)'}`,
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <div style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'var(--bg-glass)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {c.index}
                    </div>
                    <div style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.85rem', fontWeight: 500 }} title={c.name}>
                      {renamingClauseId === c.clauseUUID ? (
                        <input
                          autoFocus
                          defaultValue={c.name}
                          onClick={(e) => e.stopPropagation()}
                          onBlur={(e) => handleRenameSubmit(c.clauseUUID, c.index, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameSubmit(c.clauseUUID, c.index, e.target.value);
                            if (e.key === 'Escape') setRenamingClauseId(null);
                          }}
                          style={{ width: '100%', background: 'transparent', border: '1px solid var(--border-glass)', color: 'inherit', outline: 'none', padding: '2px 4px', borderRadius: '4px' }}
                        />
                      ) : (
                        c.name || 'Sin título'
                      )}
                    </div>

                    {renamingClauseId !== c.clauseUUID && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setRenamingClauseId(c.clauseUUID); }}
                        style={{
                          background: 'none', border: 'none', color: isActive ? 'white' : 'var(--text-muted)',
                          cursor: 'pointer', opacity: 0.7, padding: '0 4px', fontSize: '12px'
                        }}
                        title="Renombrar cláusula"
                      >
                        ✏️
                      </button>
                    )}

                    <button
                      onClick={(e) => handleDelete(c.clauseUUID, c.name, e)}
                      style={{
                        background: 'none', border: 'none', color: isActive ? 'white' : 'var(--danger-color)',
                        cursor: 'pointer', opacity: 0.7, padding: '0 4px'
                      }}
                      title="Eliminar cláusula"
                    >
                      🗑️
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Area: Single Full Document Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0 }}>
          <ClauseRichEditor
            ref={editorComponentRef}
            clauses={sorted}
            attributes={attributes}
            onSaveAll={handleSaveAll}
            activeClauseUuid={activeClauseUuid}
            loading={addLoading || opLoading || savingAll}
            hasChanges={hasChanges}
            onHasChangesChange={setHasChanges}
            onDownload={onDownload}
          />
        </div>
      </div>
    </div>
  );
}
