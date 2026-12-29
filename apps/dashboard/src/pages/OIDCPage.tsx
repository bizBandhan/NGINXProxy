import { useQuery } from '@tanstack/react-query';
import { Key, Loader2, Plus } from 'lucide-react';
import { oidcService } from '../services/oidc';

export default function OIDCPage() {
  const { data: providers, isLoading } = useQuery({
    queryKey: ['oidc-providers'],
    queryFn: () => oidcService.listProviders().then(res => res.data.data),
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
        <h1 className="text-3xl font-bold text-white">OIDC Providers</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Plus size={18} />
          Add Provider
        </button>
      </div>

      <div className="grid gap-4">
        {providers?.map((provider: any) => (
          <div key={provider.id} className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Key size={20} className="text-purple-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{provider.name}</h3>
                  <p className="text-sm text-gray-400">Type: {provider.type}</p>
                  <p className="text-xs text-gray-500 mt-1">{provider.discovery_url}</p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400">
                {provider.status}
              </span>
            </div>
          </div>
        ))}

        {providers?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Key size={48} className="mx-auto mb-4 opacity-50" />
            <p>No OIDC providers configured</p>
            <p className="text-sm mt-2">Add an OIDC provider to protect your apps with authentication</p>
          </div>
        )}
      </div>
    </div>
  );
}
