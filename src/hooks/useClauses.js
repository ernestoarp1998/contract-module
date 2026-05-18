import { useState, useCallback } from 'react';
import { clauseService } from '../api/clauseService';
import { useToast } from '../context/ToastContext';

export function useClauses() {
  const [loading, setLoading] = useState(false);
  const { success, error: toastErr } = useToast();

  const updateClause = useCallback(async (uuid, payload) => {
    setLoading(true);
    try {
      const data = await clauseService.update(uuid, payload);
      success('Cláusula actualizada', `"${data.name}" actualizada.`);
      return data;
    } catch (e) { toastErr('Error', e.message); throw e; }
    finally { setLoading(false); }
  }, [success, toastErr]);

  const deleteClause = useCallback(async (uuid, name) => {
    setLoading(true);
    try {
      await clauseService.remove(uuid);
      success('Cláusula eliminada', `"${name}" eliminada.`);
    } catch (e) { toastErr('Error', e.message); throw e; }
    finally { setLoading(false); }
  }, [success, toastErr]);

  return { loading, updateClause, deleteClause };
}
