import axiosClient from './axiosClient';

export const contractService = {
  getById:     (uuid)         => axiosClient.get(`/api/contract/${uuid}`).then(r => r.data),
  getByClient: (clientId)     => axiosClient.get(`/api/contract/${clientId}/client`).then(r => r.data),
  create:      (data)         => axiosClient.post('/api/contract', data).then(r => r.data),
  update:      (uuid, data)   => axiosClient.put(`/api/contract/${uuid}`, data).then(r => r.data),
  remove:      (uuid)         => axiosClient.delete(`/api/contract/${uuid}`).then(r => r.data),
  addClause:   (uuid, clause) => axiosClient.post(`/api/contract/${uuid}/clause`, clause).then(r => r.data),
};
