
import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  RefreshCw,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import {
  getDashboard,
  type DashboardData,
} from '../api/dashboard.api';

const statusColors: Record<string, string> = {
  planning: 'bg-slate-100 text-slate-700',
  active: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  on_hold: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-red-100 text-red-700',
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  review: 'bg-amber-100 text-amber-700',
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: number;
  icon: typeof FolderKanban;
  color: string;
}) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const organization = useAuthStore((s) => s.organization);

  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboard() {
    const orgId = Number(organization?.id);

    if (!orgId) {
      setLoading(false);
      setError('Organization information is unavailable.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await getDashboard(orgId);
      setDashboard(result);
    } catch {
      setError('Unable to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [organization?.id]);

  const stats = dashboard?.statistics;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h2>
          <p className="mt-1 text-gray-500">
            Welcome back, {user?.name || 'User'}!
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="card flex items-start gap-4">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">
              Tenant / Organization
            </p>
            <h3 className="mt-1 text-xl font-bold text-gray-900">
              {organization?.name || 'Loading...'}
            </h3>
          </div>
        </div>

        <div className="card flex items-start gap-4">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <UserRound size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500">Logged-in User</p>
            <h3 className="mt-1 text-xl font-bold text-gray-900">
              {user?.name || 'Loading...'}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              {user?.email}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />
          <span>{error}</span>
          <button onClick={loadDashboard} className="ml-auto font-semibold">
            Retry
          </button>
        </div>
      )}

      <section>
        <h3 className="mb-4 text-lg font-bold text-gray-900">
          Overview
        </h3>

        {loading && !dashboard ? (
          <p className="text-sm text-gray-500">Loading statistics...</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Projects"
              value={Number(stats?.total_projects || 0)}
              icon={FolderKanban}
              color="bg-blue-50 text-blue-600"
            />
            <StatCard
              title="Active Projects"
              value={Number(stats?.active_projects || 0)}
              icon={Activity}
              color="bg-indigo-50 text-indigo-600"
            />
            <StatCard
              title="Total Tasks"
              value={Number(stats?.total_tasks || 0)}
              icon={ListTodo}
              color="bg-purple-50 text-purple-600"
            />
            <StatCard
              title="Completed Tasks"
              value={Number(stats?.completed_tasks || 0)}
              icon={CheckCircle2}
              color="bg-emerald-50 text-emerald-600"
            />
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-5 font-bold text-gray-900">
            Task Status Overview
          </h3>

          {loading && !dashboard ? (
            <p className="text-sm text-gray-500">Loading tasks...</p>
          ) : (
            <div className="space-y-5">
              {[
                { label: 'To Do', value: stats?.todo_tasks || 0, color: 'bg-slate-400' },
                { label: 'In Progress', value: stats?.in_progress_tasks || 0, color: 'bg-blue-500' },
                { label: 'Review', value: stats?.review_tasks || 0, color: 'bg-amber-500' },
                { label: 'Completed', value: stats?.completed_tasks || 0, color: 'bg-emerald-500' },
              ].map((item) => {
                const total = Number(stats?.total_tasks || 0);
                const percentage = total
                  ? (Number(item.value) / total) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="font-semibold text-gray-900">
                        {item.value}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h3 className="mb-5 font-bold text-gray-900">
            Recent Projects
          </h3>

          {loading && !dashboard ? (
            <p className="text-sm text-gray-500">Loading projects...</p>
          ) : dashboard?.projects.length ? (
            <div className="divide-y divide-gray-100">
              {dashboard.projects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-800">
                      {project.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {project.due_date
                        ? `Due ${formatDate(project.due_date)}`
                        : 'No due date'}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                      statusColors[project.status] || statusColors.planning
                    }`}
                  >
                    {project.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No projects yet.</p>
          )}
        </div>
      </section>

      <section className="card">
        <div className="mb-5 flex items-center gap-2">
          <Clock3 size={20} className="text-blue-600" />
          <h3 className="font-bold text-gray-900">Recent Activity</h3>
        </div>

        {loading && !dashboard ? (
          <p className="text-sm text-gray-500">Loading activity...</p>
        ) : dashboard?.activity.length ? (
          <div className="divide-y divide-gray-100">
            {dashboard.activity.map((item, index) => (
              <div
                key={`${item.type}-${item.item_id}-${index}`}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
                    {item.type === 'project' ? (
                      <FolderKanban size={18} />
                    ) : (
                      <ListTodo size={18} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.type === 'project' ? 'Project' : 'Task'} ·{' '}
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>

                <span className="text-xs capitalize text-gray-500">
                  {item.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No recent activity.</p>
        )}
      </section>

      <div className="card flex items-start gap-3">
        <ShieldCheck size={22} className="shrink-0 text-emerald-600" />
        <div>
          <h3 className="font-bold text-gray-900">
            Tenant Data Isolation
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-gray-600">
            Your organization has its own tenant identity. Dashboard
            statistics and activity are restricted to your organization.
          </p>
        </div>
      </div>
    </div>
  );
}
