import api from './api';

export interface Certificate {
  id: number;
  provider: string;
  friendly_name?: string;
  domains: string[];
  expires_at?: string;
  status: string;
  created_at: string;
}

export const certificateService = {
  list: () => api.get<Certificate[]>('/certificates'),
  
  createLetsEncrypt: (domains: string[], email: string) => 
    api.post<Certificate>('/certificates/letsencrypt', { domains, email }),
  
  delete: (id: number) => api.delete(`/certificates/${id}`),
};
