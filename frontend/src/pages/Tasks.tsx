import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  CheckSquare,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { getProjects, type Project } from '../api/project.api';
import { getTeamMembers, type TeamMember } from '../api/org.api';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  type Task,
  type TaskInput,
  type TaskStatus,
  type TaskPriority,
} from '../api/task.api';

const initialForm: TaskInput = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assigned_to: null,
  due_date: null,
};

const statusLabels: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  review: 'Review',
  completed: 'Completed',
};

const priorityStyles: Record<TaskPriority, string> = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-amber-100 text-amber-700',
  high: 'bg-red-100 text-red-700',
};

export default function Tasks() {
  const organization = useAuthStore((s) => s.organization);
  const orgId = Number(organization?.id);

  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedProject, setSelectedProject] = useState<number>(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskInput>(initialForm);

  const loadTasks = useCallback(async () => {
    if (!orgId || !selectedProject) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const result = await getTasks(orgId, selectedProject);
      setTasks(result);
    } catch {
      toast.error('Unable to load tasks');
    } finally {
      setLoading(false);
    }
  }, [orgId, selectedProject]);

  const loadInitialData = useCallback(async () => {
    if (!orgId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [projectData, memberData] = await Promise.all([
        getProjects(orgId),
        getTeamMembers(orgId),
      ]);

      setProjects(projectData);
      setMembers(memberData);

      setSelectedProject((current) =>
        current || projectData[0]?.id || 0
      );
    } catch {
      toast.error('Unable to load project or team information');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const openCreateForm = () => {
    setEditingTask(null);
    setForm(initialForm);
    setShowForm(true);
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      assigned_to: task.assigned_to,
      due_date: task.due_date ? task.due_date.slice(0, 10) : null,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!orgId || !selectedProject) {
      toast.error('Please select a project');
      return;
    }

    try {
      setSaving(true);

      const payload: TaskInput = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        due_date: form.due_date || null,
      };

      if (editingTask) {
        await updateTask(
          orgId,
          selectedProject,
          editingTask.id,
          payload
        );
        toast.success('Task updated successfully');
      } else {
        await createTask(orgId, selectedProject, payload);
        toast.success('Task created successfully');
      }

      closeForm();
      await loadTasks();
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Unable to save task'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (task: Task) => {
    if (
      !orgId ||
      !selectedProject ||
      !window.confirm(`Delete "${task.title}"?`)
    ) {
      return;
    }

    try {
      await deleteTask(orgId, selectedProject, task.id);
      setTasks((current) =>
        current.filter((item) => item.id !== task.id)
      );
      toast.success('Task deleted successfully');
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Unable to delete task'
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
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Task Management
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Create, assign and track your project tasks.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadTasks}
            disabled={loading}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm flex items-center gap-2 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={openCreateForm}
            disabled={!selectedProject}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus size={18} />
            New Task
          </button>
        </div>
      </div>

      <div className="card">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Project
        </label>

        <select
          value={selectedProject || ''}
          onChange={(e) => {
            setSelectedProject(Number(e.target.value));
            closeForm();
          }}
          className="w-full md:w-96 rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="">Choose a project</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {selectedProject > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card">
              <p className="text-sm text-gray-500">Total Tasks</p>
              <h3 className="text-2xl font-bold mt-2">{tasks.length}</h3>
            </div>

            <div className="card">
              <p className="text-sm text-gray-500">To Do</p>
              <h3 className="text-2xl font-bold mt-2">
                {tasks.filter((t) => t.status === 'todo').length}
              </h3>
            </div>

            <div className="card">
              <p className="text-sm text-gray-500">In Progress</p>
              <h3 className="text-2xl font-bold text-blue-600 mt-2">
                {tasks.filter((t) => t.status === 'in_progress').length}
              </h3>
            </div>

            <div className="card">
              <p className="text-sm text-gray-500">Completed</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-2">
                {tasks.filter((t) => t.status === 'completed').length}
              </h3>
            </div>
          </div>

          {showForm && (
            <div className="card">
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-bold">
                  {editingTask ? 'Edit Task' : 'Create New Task'}
                </h3>
                <button onClick={closeForm}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Title *
                  </label>
                  <input
                    required
                    maxLength={255}
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Enter task title"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Describe the task"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as TaskStatus,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          priority: e.target.value as TaskPriority,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assign To
                    </label>
                    <select
                      value={form.assigned_to ?? ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          assigned_to: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    >
                      <option value="">Unassigned</option>
                      {members.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name} ({member.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={form.due_date || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          due_date: e.target.value || null,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-gray-300 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving
                      ? 'Saving...'
                      : editingTask
                        ? 'Save Changes'
                        : 'Create Task'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="card">
            <div className="flex items-center gap-2 mb-5">
              <CheckSquare size={20} className="text-blue-600" />
              <h3 className="font-bold text-gray-900">Project Tasks</h3>
              <span className="text-xs text-gray-500">
                ({tasks.length})
              </span>
            </div>

            {loading ? (
              <div className="text-center py-12 text-gray-500">
                Loading tasks...
              </div>
            ) : tasks.length === 0 ? (
              <div className="text-center py-12">
                <CheckSquare
                  size={40}
                  className="mx-auto text-gray-300 mb-3"
                />
                <h3 className="font-semibold text-gray-700">
                  No tasks yet
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Create your first task for this project.
                </p>
                <button
                  onClick={openCreateForm}
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
                >
                  Create Task
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-gray-500 bg-gray-50">
                    <tr>
                      <th className="px-4 py-3">Task</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Priority</th>
                      <th className="px-4 py-3">Assigned To</th>
                      <th className="px-4 py-3">Due Date</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {tasks.map((task) => (
                      <tr key={task.id} className="hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <p className="font-semibold text-gray-900">
                            {task.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                            {task.description || 'No description'}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-full px-2.5 py-1 text-xs font-semibold bg-blue-50 text-blue-700">
                            {statusLabels[task.status]}
                          </span>
                        </td>

                        <td className="px-4 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}>
                            {task.priority.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {task.assignee_name || 'Unassigned'}
                        </td>

                        <td className="px-4 py-4 text-gray-600">
                          {task.due_date
                            ? task.due_date.slice(0, 10)
                            : '—'}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => openEditForm(task)}
                              title="Edit task"
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(task)}
                              title="Delete task"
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
        </>
      )}

      {!loading && projects.length === 0 && (
        <div className="card text-center py-10 text-gray-500">
          Create a project first before adding tasks.
        </div>
      )}
    </div>
  );
}