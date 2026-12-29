import api from './api';

export interface ProxyHost {
  id: number;
  domain_names: string[];
  forward_scheme: string;
  forward_host: string;
  forward_port: number;
  enabled: boolean;
  ssl_forced: boolean;
  http2_support: boolean;
  certificate_id?: number;
  created_at: string;
  updated_at: string;
}

export const proxyHostService = {
  list: () => api.get<ProxyHost[]>('/proxy-hosts'),
  
  get: (id: number) => api.get<ProxyHost>(`/proxy-hosts/${id}`),
  
  create: (data: Partial<ProxyHost>) => api.post<ProxyHost>('/proxy-hosts', data),
  
  update: (id: number, data: Partial<ProxyHost>) => api.put<ProxyHost>(`/proxy-hosts/${id}`, data),
  
  delete: (id: number) => api.delete(`/proxy-hosts/${id}`),
};
