import { useQuery } from '@tanstack/react-query';
import { Shield, Loader2 } from 'lucide-react';
import { certificateService } from '../services/certificates';

export default function CertificatesPage() {
  const { data: certificates, isLoading } = useQuery({
    queryKey: ['certificates'],
    queryFn: () => certificateService.list().then(res => res.data.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 size={32} className="animate-spin text-blue-400" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">SSL Certificates</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Shield size={18} />
          Add Certificate
        </button>
      </div>

      <div className="grid gap-4">
        {certificates?.map((cert: any) => (
          <div key={cert.id} className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                  <Shield size={20} className="text-emerald-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{cert.friendly_name || cert.domains.join(', ')}</h3>
                  <p className="text-sm text-gray-400">Provider: {cert.provider}</p>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                cert.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
              }`}>
                {cert.status}
              </span>
            </div>
          </div>
        ))}

        {certificates?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Shield size={48} className="mx-auto mb-4 opacity-50" />
            <p>No certificates configured</p>
          </div>
        )}
      </div>
    </div>
  );
}
