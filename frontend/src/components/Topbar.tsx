
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { ChevronRight, Building2 } from 'lucide-react';

export default function Topbar() {
  const user = useAuthStore((s) => s.user);
  const organization = useAuthStore((s) => s.organization);
  const navigate = useNavigate();

  const roleLabel = organization?.role
    ? organization.role.charAt(0).toUpperCase() + organization.role.slice(1)
    : 'Member';

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-10">

      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm">
        <span
          className="text-gray-500 hover:text-gray-900 cursor-pointer transition-colors"
          onClick={() => navigate('/dashboard')}
        >
          Dashboard
        </span>

        <ChevronRight size={14} className="text-gray-400" />

        <span className="font-semibold text-gray-900">
          Overview
        </span>
      </div>

      {/* Tenant and User Information */}
      <div className="flex items-center gap-4">

        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
          <Building2 size={16} className="text-gray-400" />
          <span className="max-w-[180px] truncate">
            {organization?.name || 'My Organization'}
          </span>
        </div>

        <div className="h-8 w-px bg-gray-200 hidden sm:block" />

        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-gray-900">
            {user?.name || 'User'}
          </span>

          <span className="text-[10px] text-gray-500">
            {roleLabel}
          </span>
        </div>

      </div>
    </header>
  );
}
