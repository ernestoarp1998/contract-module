import { useState, useCallback } from 'react';
import { templateService } from '../api/templateService';
import { useToast } from '../context/ToastContext';

export function useTemplates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const { success, error: toastErr } = useToast();

  const fetchByClient = useCallback(async (clientId) => {
    if (!clientId) return;
    setLoading(true); setError(null);
    try {
      const data = await templateService.getByClient(clientId);
      setTemplates(data);
    } catch (e) { setError(e.message); toastErr('Error', e.message); }
    finally { setLoading(false); }
  }, [toastErr]);

  const createTemplate = useCallback(async (payload) => {
    const data = await templateService.create(payload);
    setTemplates(prev => [data, ...prev]);
    success('Template creado', `"${data.name}" ha sido creado.`);
    return data;
  }, [success]);

  const updateTemplate = useCallback(async (uuid, payload) => {
    const data = await templateService.update(uuid, payload);
    setTemplates(prev => prev.map(t => t.templateUUID === uuid ? data : t));
    success('Template actualizado', `"${data.name}" actualizado.`);
    return data;
  }, [success]);

  const deleteTemplate = useCallback(async (uuid, name) => {
    await templateService.remove(uuid);
    setTemplates(prev => prev.filter(t => t.templateUUID !== uuid));
    success('Template eliminado', `"${name}" eliminado.`);
  }, [success]);

  return { templates, loading, error, fetchByClient, createTemplate, updateTemplate, deleteTemplate };
}
