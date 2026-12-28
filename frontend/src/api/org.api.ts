
import api from './axios';

export interface Organization {
  id: number;
  name: string;
  slug: string;
  created_at: string;
}

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  role: 'admin' | 'member' | 'viewer';
  joined_at: string;
}

export const getOrganization = async (orgId: number) => {
  const { data } = await api.get(`/orgs/${orgId}`);
  return data.data as Organization;
};

export const getTeamMembers = async (orgId: number) => {
  const { data } = await api.get(`/orgs/${orgId}/members`);
  return data.data as TeamMember[];
};

export const addTeamMember = async (
  orgId: number,
  email: string,
  role: 'member' | 'viewer'
) => {
  const { data } = await api.post(`/orgs/${orgId}/members`, {
    email,
    role,
  });
  return data;
};
