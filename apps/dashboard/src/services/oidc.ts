import api from './api';

export interface OIDCProvider {
  id: number;
  name: string;
  type: string;
  discovery_url: string;
  client_id: string;
  scopes: string;
  status: string;
  created_at: string;
}

export const oidcService = {
  listProviders: () => api.get<OIDCProvider[]>('/oidc/providers'),
  
  createProvider: (data: Partial<OIDCProvider> & { client_secret: string }) => 
    api.post<OIDCProvider>('/oidc/providers', data),
  
  testProvider: (id: number) => api.post(`/oidc/providers/${id}/test`),
  
  deleteProvider: (id: number) => api.delete(`/oidc/providers/${id}`),
};
