import axiosClient from './axiosClient';

export const templateService = {
  getById:     (uuid)           => axiosClient.get(`/api/template/${uuid}`).then(r => r.data),
  getByClient: (clientId)       => axiosClient.get(`/api/template/${clientId}/client`).then(r => r.data),
  create:      (data)           => axiosClient.post('/api/template', data).then(r => r.data),
  update:      (uuid, data)     => axiosClient.put(`/api/template/${uuid}`, data).then(r => r.data),
  remove:      (uuid)           => axiosClient.delete(`/api/template/${uuid}`).then(r => r.data),
  addClause:   (uuid, clause)   => axiosClient.post(`/api/template/${uuid}/clause`, clause).then(r => r.data),
};
