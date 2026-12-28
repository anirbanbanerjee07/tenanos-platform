
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Building2, Users, UserPlus, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import {
  getOrganization,
  getTeamMembers,
  addTeamMember,
  type Organization as OrganizationType,
  type TeamMember,
} from '../api/org.api';

export default function Organization() {
  const organization = useAuthStore((s) => s.organization);
  const orgId = Number(organization?.id);

  const [details, setDetails] = useState<OrganizationType | null>(null);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'member' | 'viewer'>('member');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const isAdmin = organization?.role === 'admin';

  const loadData = useCallback(async () => {
    if (!Number.isSafeInteger(orgId) || orgId <= 0) {
      setLoading(false);
      return;
    }

    try {
      const [org, team] = await Promise.all([
        getOrganization(orgId),
        getTeamMembers(orgId),
      ]);

      setDetails(org);
      setMembers(team);
    } catch {
      toast.error('Unable to load organization information');
    } finally {
      setLoading(false);
    }
  }, [orgId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddMember = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!Number.isSafeInteger(orgId) || orgId <= 0 || !email.trim()) {
      toast.error('Please enter a valid email address');
      return;
    }

    setAdding(true);

    try {
      await addTeamMember(orgId, email.trim(), role);
      toast.success('Team member added successfully');
      setEmail('');
      await loadData();
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Unable to add team member'
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <p className="text-gray-500">Loading organization...</p>;
  }

  if (!orgId || !details) {
    return (
      <div className="card">
        <h2 className="text-lg font-bold text-gray-900">
          Organization unavailable
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          Organization information could not be loaded. Please log in again or refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Organization</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage your organization and team members.
        </p>
      </div>

      <section className="card flex items-start gap-4">
        <div className="p-3 rounded-xl bg-blue-50">
          <Building2 className="text-blue-600" size={26} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {details.name}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Organization ID: {details.id}
          </p>
          <p className="text-sm text-gray-500">
            Slug: {details.slug}
          </p>
        </div>
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="text-blue-600" size={22} />
            <h2 className="text-lg font-bold text-gray-900">
              Team Members ({members.length})
            </h2>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-gray-500 bg-gray-50">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {members.map((member) => (
                <tr key={member.id}>
                  <td className="px-4 py-4 font-medium text-gray-900">
                    {member.name}
                  </td>
                  <td className="px-4 py-4 text-gray-600">
                    {member.email}
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 text-blue-700 px-2.5 py-1 text-xs font-medium">
                      {member.role === 'admin' && (
                        <ShieldCheck size={13} />
                      )}
                      {member.role}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-gray-500">
                    {new Date(member.joined_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}

              {members.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    No team members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isAdmin && (
        <section className="card">
          <div className="flex items-center gap-3 mb-5">
            <UserPlus className="text-blue-600" size={22} />
            <h2 className="text-lg font-bold text-gray-900">
              Add Team Member
            </h2>
          </div>

          <p className="text-sm text-gray-500 mb-5">
            Add an existing registered TenantOS user to your organization.
          </p>

          <form
            onSubmit={handleAddMember}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered user's email"
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as 'member' | 'viewer')
              }
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm"
            >
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>

            <button
              type="submit"
              disabled={adding}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium rounded-lg px-5 py-2.5 text-sm"
            >
              {adding ? 'Adding...' : 'Add Member'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
