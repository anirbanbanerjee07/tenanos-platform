import api from './axios';

export interface DashboardStatistics {
  total_projects: number;
  active_projects: number;
  completed_projects: number;
  total_tasks: number;
  todo_tasks: number;
  in_progress_tasks: number;
  review_tasks: number;
  completed_tasks: number;
}

export interface RecentProject {
  id: number;
  name: string;
  status: string;
  due_date: string | null;
  created_at: string;
}

export interface RecentActivity {
  type: 'project' | 'task';
  item_id: number;
  title: string;
  status: string;
  created_at: string;
}

export interface DashboardData {
  statistics: DashboardStatistics;
  projects: RecentProject[];
  activity: RecentActivity[];
}

export async function getDashboard(
  orgId: number
): Promise<DashboardData> {
  const { data } = await api.get(`/orgs/${orgId}/dashboard`);
  return data.data;
}