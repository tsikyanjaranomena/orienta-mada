import { ReactNode, useMemo } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, GraduationCap, Users, Pencil, FileText, LogOut, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authAPI } from '@/services/api';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/classes', label: 'Gestion des Classes', icon: GraduationCap },
  { to: '/admin/eleves', label: 'Gestion des Élèves', icon: Users },
  { to: '/admin/notes', label: 'Saisie des Notes', icon: Pencil },
  { to: '/admin/rapports', label: 'Rapports & Exports', icon: FileText },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useMemo(() => authAPI.getCurrentUser(), []);
  const displayName = user?.eleve_nom || user?.username || 'Utilisateur';
  const roleLabel = user ? (user.is_admin ? 'Admin' : 'Élève') : '';
  const initials = displayName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-blue-50 to-indigo-100">
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col border-r bg-white/90 backdrop-blur-sm shadow-sm z-30">
        <div className="px-6 py-5 border-b">
          <div className="text-xs uppercase tracking-[0.08em] text-muted-foreground">Administration</div>
          <div className="text-lg font-semibold text-gray-900">Orienta Mada</div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={() => {
                const active = pathname.startsWith(item.to);
                return `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors border border-transparent ${
                  active
                    ? 'bg-blue-50 text-blue-700 shadow-inner border-blue-100'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`;
              }}
            >
              <span
                className={`h-8 w-[3px] rounded-full transition-colors ${
                  pathname.startsWith(item.to) ? 'bg-blue-600' : 'bg-transparent group-hover:bg-gray-300'
                }`}
              />
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-4 space-y-2">
          {roleLabel && (
            <div className="flex items-center gap-2 rounded-md border bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                {initials || 'U'}
              </div>
              <div className="leading-tight">
                <div className="text-xs text-muted-foreground">Rôle</div>
                <div className="font-medium text-gray-900">{roleLabel}</div>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-gray-700 hover:text-gray-900"
            onClick={() => {
              authAPI.logout?.();
              navigate('/login');
            }}
          >
            <LogOut className="h-4 w-4" />
            Déconnexion
          </Button>
        </div>
      </aside>

      <div className="flex-1 min-h-screen flex flex-col w-full md:pl-64">
        {/* Top bar actions visible sur toutes les pages admin */}
        <div className="hidden md:flex justify-between items-center gap-4 px-6 py-3 bg-white/90 backdrop-blur-sm border-b sticky top-0 z-20">
          {user && (
            <div className="flex items-center gap-3 rounded-md border bg-white px-3 py-2 shadow-sm">
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                {initials || 'U'}
              </div>
              <div className="leading-tight text-sm font-semibold text-gray-900">{displayName}</div>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Button variant="outline" className="gap-2" onClick={() => navigate('/admin/settings')}>
              <Settings className="h-4 w-4" />
              Paramètres
            </Button>
            <Button
              variant="outline"
              className="gap-2"
              onClick={() => {
                authAPI.logout?.();
                navigate('/login');
              }}
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
