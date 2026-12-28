
import api from './axios';

export type ProjectStatus =
  | 'planning'
  | 'active'
  | 'on_hold'
  | 'completed'
  | 'cancelled';

export interface Project {
  id: number;
  tenant_id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  due_date: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  creator_name: string;
}

export interface ProjectInput {
  name: string;
  description: string;
  status: ProjectStatus;
  start_date: string | null;
  due_date: string | null;
}

const projectUrl = (orgId: number) => `/orgs/${orgId}/projects`;

export async function getProjects(orgId: number): Promise<Project[]> {
  const { data } = await api.get(projectUrl(orgId));
  return data.data;
}

export async function createProject(
  orgId: number,
  project: ProjectInput
): Promise<Project> {
  const { data } = await api.post(projectUrl(orgId), project);
  return data.data;
}

export async function updateProject(
  orgId: number,
  projectId: number,
  project: Partial<ProjectInput>
): Promise<Project> {
  const { data } = await api.put(
    `${projectUrl(orgId)}/${projectId}`,
    project
  );
  return data.data;
}

export async function deleteProject(
  orgId: number,
  projectId: number
) {
  const { data } = await api.delete(
    `${projectUrl(orgId)}/${projectId}`
  );
  return data;
}
