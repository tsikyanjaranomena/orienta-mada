import { useMemo } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, UserRound, Shield, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authAPI } from '@/services/api';

const links = [
  { to: '/login', label: 'Connexion', icon: UserRound },
  { to: '/admin/dashboard', label: 'Admin', icon: Shield },
  { to: '/student/dashboard', label: 'Élève', icon: GraduationCap },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const isAuthRoute = pathname === '/login' || pathname === '/register';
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
    <div className="min-h-screen flex flex-col">
      {!isAdminRoute && !isAuthRoute && (
        <header className="border-b bg-white/80 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-6">
            <button
              className="flex items-center gap-2 text-lg font-semibold text-gray-900"
              onClick={() => navigate('/login')}
            >
              <span className="h-3 w-3 rounded-full bg-blue-600 inline-block" />
              <span>Orienta Mada</span>
            </button>

            <nav className="flex items-center gap-2">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'text-gray-700 hover:bg-gray-50'
                    }`
                  }
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {user && (
              <div className="hidden sm:flex items-center gap-3 rounded-md border bg-white px-3 py-2 shadow-sm">
                <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                  {initials || 'U'}
                </div>
                <div className="leading-tight">
                  <div className="text-sm font-semibold text-gray-900">{displayName}</div>
                  <div className="text-xs text-muted-foreground">{roleLabel}</div>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              onClick={() => {
                authAPI.logout?.();
                navigate('/login');
              }}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </header>
      )}

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
