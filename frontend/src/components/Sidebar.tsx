
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import {
  LayoutDashboard,
  LogOut,
  Settings,
  Building2,
  Users,
  FolderKanban,
  ClipboardList,
} from 'lucide-react';

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const organization = useAuthStore((s) => s.organization);
  const logoutAction = useAuthStore((s) => s.logoutAction);

  const navigate = useNavigate();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logoutAction();
    setShowUserMenu(false);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  const linkClass = (path: string) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
      isActive(path)
        ? 'bg-blue-900/40 text-white'
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col bg-[#0f172a]">
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center border-b border-slate-800 px-6">
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-blue-600 p-1.5">
            <Building2 size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white">
            TenantOS
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6">
        <div className="space-y-2 px-3">
          <Link to="/dashboard" className={linkClass('/dashboard')}>
            <LayoutDashboard
              size={18}
              className={isActive('/dashboard') ? 'text-blue-400' : ''}
            />
            <span>Dashboard</span>
          </Link>

          <Link to="/organization" className={linkClass('/organization')}>
            <Users
              size={18}
              className={isActive('/organization') ? 'text-blue-400' : ''}
            />
            <span>Organization</span>
          </Link>

          <Link to="/projects" className={linkClass('/projects')}>
            <FolderKanban
              size={18}
              className={isActive('/projects') ? 'text-blue-400' : ''}
            />
            <span>Projects</span>
          </Link>

          <Link to="/tasks" className={linkClass('/tasks')}>
            <ClipboardList
              size={18}
              className={isActive('/tasks') ? 'text-blue-400' : ''}
            />
            <span>Tasks</span>
          </Link>
        </div>

        {/* Organization Info */}
        <div className="mt-8 px-6">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Organization
          </p>

          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Building2 size={16} className="shrink-0 text-slate-500" />
            <span className="truncate">
              {organization?.name || 'My Organization'}
            </span>
          </div>
        </div>
      </nav>

      {/* User Account */}
      <div className="border-t border-slate-800 bg-[#0b1222] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || 'User'}
              </p>
              <p className="truncate text-xs text-slate-500">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowUserMenu((prev) => !prev)}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-800 hover:text-white"
              title="Account actions"
              aria-label="Account actions"
              aria-expanded={showUserMenu}
            >
              <Settings size={18} />
            </button>

            {showUserMenu && (
              <div className="absolute bottom-10 right-0 z-20 w-36 rounded-lg border border-slate-700 bg-slate-900 py-1 shadow-xl">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center px-3 py-2 text-xs text-red-300 hover:bg-slate-800 hover:text-red-200"
                >
                  <LogOut size={14} className="mr-2" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
