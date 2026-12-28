import api from './axios';

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: number;
  tenant_id: number;
  project_id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: number | null;
  assignee_name: string | null;
  due_date: string | null;
  created_by: number;
  creator_name: string;
  created_at: string;
  updated_at: string;
}

export interface TaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: number | null;
  due_date: string | null;
}

const taskUrl = (orgId: number, projectId: number) =>
  `/orgs/${orgId}/projects/${projectId}/tasks`;

export async function getTasks(
  orgId: number,
  projectId: number
): Promise<Task[]> {
  const { data } = await api.get(taskUrl(orgId, projectId));
  return data.data;
}

export async function createTask(
  orgId: number,
  projectId: number,
  task: TaskInput
): Promise<Task> {
  const { data } = await api.post(taskUrl(orgId, projectId), task);
  return data.data;
}

export async function updateTask(
  orgId: number,
  projectId: number,
  taskId: number,
  task: Partial<TaskInput>
): Promise<Task> {
  const { data } = await api.put(
    `${taskUrl(orgId, projectId)}/${taskId}`,
    task
  );
  return data.data;
}

export async function deleteTask(
  orgId: number,
  projectId: number,
  taskId: number
) {
  const { data } = await api.delete(
    `${taskUrl(orgId, projectId)}/${taskId}`
  );
  return data;
}