import { useQuery } from '@tanstack/react-query';
import { Globe, Shield, Key, Activity } from 'lucide-react';
import api from '../services/api';

export default function DashboardPage() {
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: () => api.get('/stats').then(res => res.data),
  });

  const cards = [
    {
      title: 'Proxy Hosts',
      value: stats?.proxy_hosts?.total || 0,
      subtitle: `${stats?.proxy_hosts?.enabled || 0} enabled`,
      icon: Globe,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'SSL Certificates',
      value: stats?.certificates?.total || 0,
      subtitle: `${stats?.certificates?.active || 0} active`,
      icon: Shield,
      color: 'from-emerald-500 to-emerald-600',
    },
    {
      title: 'OIDC Providers',
      value: stats?.oidc?.providers || 0,
      subtitle: 'Configured',
      icon: Key,
      color: 'from-purple-500 to-purple-600',
    },
    {
      title: 'Status',
      value: 'Healthy',
      subtitle: 'All systems operational',
      icon: Activity,
      color: 'from-amber-500 to-amber-600',
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                  <Icon size={24} className="text-white" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white">{card.value}</h3>
              <p className="text-sm text-gray-400 mt-1">{card.title}</p>
              <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Quick Start</h2>
        <div className="space-y-3 text-sm text-gray-300">
          <p>1. Add a <span className="text-blue-400">Proxy Host</span> to route traffic to your services</p>
          <p>2. Configure <span className="text-emerald-400">SSL Certificates</span> for HTTPS</p>
          <p>3. Set up <span className="text-purple-400">OIDC Providers</span> to protect your apps with authentication</p>
          <p>4. Manage <span className="text-amber-400">Users</span> and permissions</p>
        </div>
      </div>
    </div>
  );
}
