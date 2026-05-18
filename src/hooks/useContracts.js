import { useState, useCallback } from 'react';
import { contractService } from '../api/contractService';
import { useToast } from '../context/ToastContext';

export function useContracts() {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);
  const { success, error: toastErr } = useToast();

  const fetchByClient = useCallback(async (clientId) => {
    if (!clientId) return;
    setLoading(true); setError(null);
    try {
      const data = await contractService.getByClient(clientId);
      setContracts(data);
    } catch (e) { setError(e.message); toastErr('Error', e.message); }
    finally { setLoading(false); }
  }, [toastErr]);

  const createContract = useCallback(async (payload) => {
    const data = await contractService.create(payload);
    setContracts(prev => [data, ...prev]);
    success('Contrato creado', `Contrato #${data.contractNumber} creado.`);
    return data;
  }, [success]);

  const updateContract = useCallback(async (uuid, payload) => {
    const data = await contractService.update(uuid, payload);
    setContracts(prev => prev.map(c => c.contractUUID === uuid ? data : c));
    success('Contrato actualizado', `#${data.contractNumber} actualizado.`);
    return data;
  }, [success]);

  const deleteContract = useCallback(async (uuid, num) => {
    await contractService.remove(uuid);
    setContracts(prev => prev.filter(c => c.contractUUID !== uuid));
    success('Contrato eliminado', `Contrato #${num} eliminado.`);
  }, [success]);

  return { contracts, loading, error, fetchByClient, createContract, updateContract, deleteContract };
}
