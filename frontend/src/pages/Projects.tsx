import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  CalendarDays,
  X,
  RefreshCw,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
  type Project,
  type ProjectInput,
  type ProjectStatus,
} from '../api/project.api';

const initialForm: ProjectInput = {
  name: '',
  description: '',
  status: 'planning',
  start_date: '',
  due_date: '',
};

const statusStyles: Record<ProjectStatus, string> = {
  planning: 'bg-slate-100 text-slate-700',
  active: 'bg-blue-100 text-blue-700',
  on_hold: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

function dateValue(value: string | null) {
  return value ? value.slice(0, 10) : '';
}

export default function Projects() {
  const organization = useAuthStore((s) => s.organization);
  const orgId = Number(organization?.id);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectInput>(initialForm);

  const loadProjects = useCallback(async () => {
    if (!orgId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await getProjects(orgId);
      setProjects(result);
    } catch {
      toast.error('Unable to load projects');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const openCreateForm = () => {
    setEditingProject(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (project: Project) => {
    setEditingProject(project);
    setForm({
      name: project.name,
      description: project.description || '',
      status: project.status,
      start_date: dateValue(project.start_date),
      due_date: dateValue(project.due_date),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingProject(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!orgId) {
      toast.error('Organization not found');
      return;
    }

    if (form.start_date && form.due_date && form.due_date < form.start_date) {
      toast.error('Due date cannot be earlier than start date');
      return;
    }

    try {
      setSaving(true);

      const payload: ProjectInput = {
        ...form,
        name: form.name.trim(),
        description: form.description.trim(),
        start_date: form.start_date || null,
        due_date: form.due_date || null,
      };

      if (editingProject) {
        await updateProject(orgId, editingProject.id, payload);
        toast.success('Project updated successfully');
      } else {
        await createProject(orgId, payload);
        toast.success('Project created successfully');
      }

      closeForm();
      await loadProjects();
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Unable to save project'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!orgId || !window.confirm(`Delete "${project.name}"?`)) return;

    try {
      await deleteProject(orgId, project.id);
      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
      toast.success('Project deleted successfully');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Unable to delete project'
      );
    }
  };

  if (!orgId) {
    return (
      <div className="card text-center py-10">
        Organization information is unavailable. Please log in again.
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Project Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Create, organize and track your organization projects.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadProjects}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-2"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreateForm}
            className="	rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Plus size={18} />
            New Project
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-sm text-gray-500">Total Projects</p>
          <h3 className="text-2xl font-bold mt-2">{projects.length}</h3>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Active Projects</p>
          <h3 className="text-2xl font-bold text-blue-600 mt-2">
            {projects.filter((p) => p.status === 'active').length}
          </h3>
        </div>
        <div className="card">
          <p className="text-sm text-gray-500">Completed Projects</p>
          <h3 className="text-2xl font-bold text-emerald-600 mt-2">
            {projects.filter((p) => p.status === 'completed').length}
          </h3>
        </div>
      </div>

      {showForm && (
        <div className="card">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-lg font-bold text-gray-900">
              {editingProject ? 'Edit Project' : 'Create New Project'}
            </h3>
            <button onClick={closeForm} className="text-gray-400 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
              <input
                required
                maxLength={255}
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter project name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your project"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as ProjectStatus,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="on_hold">On Hold</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={form.start_date || ''}
                  onChange={(e) =>
                    setForm({ ...form, start_date: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={form.due_date || ''}
                  onChange={(e) =>
                    setForm({ ...form, due_date: e.target.value })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="	rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? 'Saving...'
                  : editingProject
                    ? 'Save Changes'
                    : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-2 mb-5">
          <FolderKanban size={20} className="text-blue-600" />
          <h3 className="font-bold text-gray-900">All Projects</h3>
          <span className="text-xs text-gray-500">({projects.length})</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <FolderKanban size={40} className="mx-auto text-gray-300 mb-3" />
            <h3 className="font-semibold text-gray-700">No projects yet</h3>
            <p className="text-sm text-gray-500 mt-1">
              Create your first project to get started.
            </p>
            <button onClick={openCreateForm} className="	rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 mt-4">
              Create Project
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-gray-500 bg-gray-50">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Start Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Created By</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-900">
                        {project.name}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                        {project.description || 'No description'}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusStyles[project.status]}`}>
                        {project.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {dateValue(project.start_date) || '—'}
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={14} />
                        {dateValue(project.due_date) || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-gray-600">
                      {project.creator_name}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditForm(project)}
                          title="Edit project"
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(project)}
                          title="Delete project"
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
