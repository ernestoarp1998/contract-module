import axiosClient from './axiosClient';

export const clauseService = {
  getById: (uuid)       => axiosClient.get(`/api/clause/${uuid}`).then(r => r.data),
  update:  (uuid, data) => axiosClient.put(`/api/clause/${uuid}`, data).then(r => r.data),
  remove:  (uuid)       => axiosClient.delete(`/api/clause/${uuid}`).then(r => r.data),
};
