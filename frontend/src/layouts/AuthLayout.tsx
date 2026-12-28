
import { Outlet } from 'react-router-dom';
import { Building2, ShieldCheck, Layers3 } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">

      {/* Left Panel: TenantOS Branding */}
      <div className="md:w-1/2 bg-[#0f172a] p-12 flex flex-col justify-center text-white space-y-8">

        <div className="flex items-center space-x-3">
          <div className="bg-blue-500 p-2 rounded-lg">
            <Building2 size={32} className="text-white" />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            TenantOS
          </h1>
        </div>

        <div className="space-y-4">
          <h2 className="text-4xl font-extrabold leading-tight">
            One platform. Multiple tenants. Secure data separation.
          </h2>

          <p className="text-slate-400 text-lg">
            A multi-tenant SaaS architecture designed to manage
            organization-specific access and data independently.
          </p>
        </div>

        <ul className="space-y-5 text-slate-300">
          <li className="flex items-center space-x-3">
            <Layers3 size={20} className="text-blue-400" />
            <span>Shared database architecture</span>
          </li>

          <li className="flex items-center space-x-3">
            <Building2 size={20} className="text-blue-400" />
            <span>Tenant-specific organization access</span>
          </li>

          <li className="flex items-center space-x-3">
            <ShieldCheck size={20} className="text-blue-400" />
            <span>Tenant data isolation using tenant_id</span>
          </li>
        </ul>

        <div className="pt-8 border-t border-slate-800">
          <p className="text-slate-500 text-sm">
            © 2026 TenantOS | Designed & Developed by Group 8.
          </p>
        </div>

      </div>

      {/* Right Panel: Authentication Forms */}
      <div className="md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>

    </div>
  );
}
