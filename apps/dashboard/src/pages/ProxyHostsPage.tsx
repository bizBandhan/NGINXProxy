import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Globe, Trash2, Edit, Loader2 } from 'lucide-react';
import { proxyHostService, ProxyHost } from '../services/proxy-hosts';
import toast from 'react-hot-toast';

export default function ProxyHostsPage() {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { data: hosts, isLoading } = useQuery({
    queryKey: ['proxy-hosts'],
    queryFn: () => proxyHostService.list().then(res => res.data.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => proxyHostService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proxy-hosts'] });
      toast.success('Proxy host deleted');
    },
    onError: () => toast.error('Failed to delete proxy host'),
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
        <h1 className="text-3xl font-bold text-white">Proxy Hosts</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors"
        >
          <Plus size={18} />
          Add Proxy Host
        </button>
      </div>

      <div className="grid gap-4">
        {hosts?.map((host: ProxyHost) => (
          <div key={host.id} className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${host.enabled ? 'bg-emerald-500/10' : 'bg-gray-700'}`}>
                  <Globe size={20} className={host.enabled ? 'text-emerald-400' : 'text-gray-500'} />
                </div>
                <div>
                  <h3 className="font-semibold text-white">{host.domain_names.join(', ')}</h3>
                  <p className="text-sm text-gray-400">
                    → {host.forward_scheme}://{host.forward_host}:{host.forward_port}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${host.enabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-700 text-gray-400'}`}>
                  {host.enabled ? 'Active' : 'Disabled'}
                </span>
                <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
                  <Edit size={16} className="text-gray-400" />
                </button>
                <button
                  onClick={() => deleteMutation.mutate(host.id)}
                  className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <Trash2 size={16} className="text-red-400" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {hosts?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Globe size={48} className="mx-auto mb-4 opacity-50" />
            <p>No proxy hosts configured</p>
            <p className="text-sm mt-2">Click "Add Proxy Host" to get started</p>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateProxyHostModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
}

function CreateProxyHostModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    domain_names: '',
    forward_host: '',
    forward_port: 80,
    forward_scheme: 'http',
  });

  const createMutation = useMutation({
    mutationFn: () => proxyHostService.create({
      domain_names: formData.domain_names.split(',').map(d => d.trim()),
      forward_host: formData.forward_host,
      forward_port: formData.forward_port,
      forward_scheme: formData.forward_scheme,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['proxy-hosts'] });
      toast.success('Proxy host created');
      onClose();
    },
    onError: () => toast.error('Failed to create proxy host'),
  });

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Add Proxy Host</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Domain Names</label>
            <input
              type="text"
              value={formData.domain_names}
              onChange={(e) => setFormData({ ...formData, domain_names: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white"
              placeholder="app.example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Forward Host</label>
            <input
              type="text"
              value={formData.forward_host}
              onChange={(e) => setFormData({ ...formData, forward_host: e.target.value })}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white"
              placeholder="192.168.1.100"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Forward Port</label>
            <input
              type="number"
              value={formData.forward_port}
              onChange={(e) => setFormData({ ...formData, forward_port: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
