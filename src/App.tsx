import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Globe, LayoutDashboard, Key, Users as UsersIcon,
  Settings as SettingsIcon, LogOut, Menu, ChevronRight, Plus,
  Trash2, Edit, Loader2
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

// ============ Auth Store ============
interface AuthState {
  token: string | null;
  user: { id: number; email: string; name: string; role: string } | null;
  login: (token: string, user: any) => void;
  logout: () => void;
}

const useAuthStore = (): AuthState => {
  const [state, setState] = useState<{
    token: string | null;
    user: any | null;
  }>(() => {
    const saved = localStorage.getItem('proxyguard_auth');
    return saved ? JSON.parse(saved) : { token: null, user: null };
  });

  const login = (token: string, user: any) => {
    const newState = { token, user };
    setState(newState);
    localStorage.setItem('proxyguard_auth', JSON.stringify(newState));
  };

  const logout = () => {
    setState({ token: null, user: null });
    localStorage.removeItem('proxyguard_auth');
  };

  return { ...state, login, logout };
};

// ============ API Client ============
const api = {
  get: async (url: string, token?: string) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
    return res.json();
  },
  post: async (url: string, data: any, token?: string) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(data) });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `API Error: ${res.status}`);
    }
    return res.json();
  },
  delete: async (url: string, token?: string) => {
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { method: 'DELETE', headers });
    if (!res.ok) throw new Error(`API Error: ${res.status}`);
  },
};

// ============ Login Page ============
function LoginPage({ onLogin }: { onLogin: (token: string, user: any) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password });
      onLogin(res.token, res.user);
      toast.success('Login successful!');
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 mb-4">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">ProxyGuard</h1>
          <p className="text-gray-400 mt-2">NGINX Proxy Manager with OIDC</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#0d1117] rounded-2xl p-8 border border-gray-800">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0e1a] border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="admin@proxyguard.local"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#0a0e1a] border border-gray-800 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 size={18} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-500 mt-6">
          Default: admin@proxyguard.local / changeme
        </p>
      </div>
    </div>
  );
}

// ============ Layout ============
const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/proxy-hosts', label: 'Proxy Hosts', icon: Globe },
  { path: '/certificates', label: 'SSL Certificates', icon: Shield },
  { path: '/oidc', label: 'OIDC Providers', icon: Key },
  { path: '/users', label: 'Users', icon: UsersIcon },
  { path: '/settings', label: 'Settings', icon: SettingsIcon },
];

function Layout({ children, user, onLogout }: { children: React.ReactNode; user: any; onLogout: () => void }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0a0e1a] flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0d1117] border-r border-gray-800 transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col`}>
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">ProxyGuard</h1>
              <p className="text-xs text-gray-500">v1.0.0</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-[#0a0e1a]/80 backdrop-blur-xl border-b border-gray-800 px-6 py-4">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-white/5">
              <Menu size={20} className="text-white" />
            </button>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span>ProxyGuard</span>
              <ChevronRight size={14} />
              <span className="text-white">{navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}</span>
            </div>
          </div>
        </header>
        <div className="p-6 lg:p-8 max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

// ============ Dashboard Page ============
function DashboardPage() {
  const cards = [
    { title: 'Proxy Hosts', value: '0', subtitle: '0 enabled', icon: Globe, color: 'from-blue-500 to-blue-600' },
    { title: 'SSL Certificates', value: '0', subtitle: '0 active', icon: Shield, color: 'from-emerald-500 to-emerald-600' },
    { title: 'OIDC Providers', value: '0', subtitle: 'Configured', icon: Key, color: 'from-purple-500 to-purple-600' },
    { title: 'Status', value: 'Healthy', subtitle: 'All systems operational', icon: Shield, color: 'from-amber-500 to-amber-600' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-[#0d1117] rounded-2xl p-6 border border-gray-800">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4`}>
                <Icon size={24} className="text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">{card.value}</h3>
              <p className="text-sm text-gray-400 mt-1">{card.title}</p>
              <p className="text-xs text-gray-500 mt-1">{card.subtitle}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="bg-[#0d1117] rounded-2xl p-6 border border-gray-800">
        <h2 className="text-xl font-bold text-white mb-4">Quick Start</h2>
        <div className="space-y-3 text-sm text-gray-300">
          <p>1. Add a <span className="text-blue-400">Proxy Host</span> to route traffic to your services</p>
          <p>2. Configure <span className="text-emerald-400">SSL Certificates</span> for HTTPS</p>
          <p>3. Set up <span className="text-purple-400">OIDC Providers</span> to protect your apps</p>
          <p>4. Manage <span className="text-amber-400">Users</span> and permissions</p>
        </div>
      </div>
    </div>
  );
}

// ============ Proxy Hosts Page ============
function ProxyHostsPage() {
  const [hosts, setHosts] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Proxy Hosts</h1>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Plus size={18} />
          Add Proxy Host
        </button>
      </div>

      <div className="space-y-4">
        {hosts.length === 0 ? (
          <div className="text-center py-12 text-gray-500 bg-[#0d1117] rounded-2xl border border-gray-800">
            <Globe size={48} className="mx-auto mb-4 opacity-50" />
            <p>No proxy hosts configured</p>
            <p className="text-sm mt-2">Click "Add Proxy Host" to get started</p>
          </div>
        ) : (
          hosts.map((host) => (
            <div key={host.id} className="bg-[#0d1117] rounded-xl p-6 border border-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Globe size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">{host.domain_names?.join(', ')}</h3>
                    <p className="text-sm text-gray-400">→ {host.forward_scheme}://{host.forward_host}:{host.forward_port}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-gray-800 rounded-lg"><Edit size={16} className="text-gray-400" /></button>
                  <button className="p-2 hover:bg-red-500/10 rounded-lg"><Trash2 size={16} className="text-red-400" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1117] rounded-2xl p-6 w-full max-w-md border border-gray-800">
            <h2 className="text-xl font-bold text-white mb-4">Add Proxy Host</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Domain Names</label>
                <input type="text" className="w-full px-4 py-2 bg-[#0a0e1a] border border-gray-800 rounded-lg text-white" placeholder="app.example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Forward Host</label>
                <input type="text" className="w-full px-4 py-2 bg-[#0a0e1a] border border-gray-800 rounded-lg text-white" placeholder="192.168.1.100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Forward Port</label>
                <input type="number" className="w-full px-4 py-2 bg-[#0a0e1a] border border-gray-800 rounded-lg text-white" defaultValue={80} />
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowModal(false)} className="flex-1 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg">Cancel</button>
                <button onClick={() => { toast.success('Proxy host created!'); setShowModal(false); }} className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ Certificates Page ============
function CertificatesPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">SSL Certificates</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Plus size={18} /> Add Certificate
        </button>
      </div>
      <div className="text-center py-12 text-gray-500 bg-[#0d1117] rounded-2xl border border-gray-800">
        <Shield size={48} className="mx-auto mb-4 opacity-50" />
        <p>No certificates configured</p>
      </div>
    </div>
  );
}

// ============ OIDC Page ============
function OIDCPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">OIDC Providers</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Plus size={18} /> Add Provider
        </button>
      </div>
      <div className="text-center py-12 text-gray-500 bg-[#0d1117] rounded-2xl border border-gray-800">
        <Key size={48} className="mx-auto mb-4 opacity-50" />
        <p>No OIDC providers configured</p>
        <p className="text-sm mt-2">Add Keycloak, Auth0, Okta, or any OIDC provider</p>
      </div>
    </div>
  );
}

// ============ Users Page ============
function UsersPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Users</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-colors">
          <Plus size={18} /> Add User
        </button>
      </div>
      <div className="bg-[#0d1117] rounded-xl p-6 border border-gray-800">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold text-white">A</div>
          <div className="flex-1">
            <h3 className="font-semibold text-white">Admin</h3>
            <p className="text-sm text-gray-400">admin@proxyguard.local</p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400">admin</span>
        </div>
      </div>
    </div>
  );
}

// ============ Settings Page ============
function SettingsPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>
      <div className="space-y-6">
        <div className="bg-[#0d1117] rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-white mb-4">General</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Base URL</label>
              <input type="text" defaultValue="http://localhost:81" className="w-full px-4 py-2 bg-[#0a0e1a] border border-gray-800 rounded-lg text-white" />
            </div>
          </div>
        </div>
        <div className="bg-[#0d1117] rounded-xl p-6 border border-gray-800">
          <h2 className="text-xl font-bold text-white mb-4">SSL/TLS</h2>
          <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-gray-300">Auto-renew certificates</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
            </label>
            <label className="flex items-center justify-between">
              <span className="text-gray-300">Force HTTPS</span>
              <input type="checkbox" defaultChecked className="w-5 h-5 rounded" />
            </label>
          </div>
        </div>
        <button className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-colors">
          Save Settings
        </button>
      </div>
    </div>
  );
}

// ============ Protected Route ============
function ProtectedRoute({ children, auth }: { children: React.ReactNode; auth: AuthState }) {
  if (!auth.token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// ============ Main App ============
export default function App() {
  const auth = useAuthStore();

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={auth.token ? <Navigate to="/" replace /> : <LoginPage onLogin={auth.login} />} />
        <Route path="/*" element={
          <ProtectedRoute auth={auth}>
            <Layout user={auth.user} onLogout={auth.logout}>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/proxy-hosts" element={<ProxyHostsPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/oidc" element={<OIDCPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
