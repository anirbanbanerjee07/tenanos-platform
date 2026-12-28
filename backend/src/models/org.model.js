
const { query } = require('../config/db');

async function findMembership(userId, orgId) {
  const [rows] = await query(
    `SELECT tenant_id AS organization_id, user_id, role
     FROM tenant_members
     WHERE user_id = ? AND tenant_id = ?
     LIMIT 1`,
    [userId, orgId]
  );

  return rows[0] || null;
}

async function findById(orgId) {
  const [rows] = await query(
    `SELECT id, name, slug, created_at, updated_at
     FROM tenants WHERE id = ? LIMIT 1`,
    [orgId]
  );

  return rows[0] || null;
}

async function listMembers(orgId) {
  const [rows] = await query(
    `SELECT u.id, u.name, u.email, u.avatar_url,
            tm.role, tm.joined_at
     FROM tenant_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE tm.tenant_id = ?
     ORDER BY tm.joined_at ASC`,
    [orgId]
  );

  return rows;
}

async function findUserMembership(email, orgId) {
  const [rows] = await query(
    `SELECT tm.id
     FROM tenant_members tm
     JOIN users u ON u.id = tm.user_id
     WHERE u.email = ? AND tm.tenant_id = ?
     LIMIT 1`,
    [email, orgId]
  );

  return rows[0] || null;
}

async function addMember(orgId, email, role) {
  const [users] = await query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (!users.length) return null;

  await query(
    `INSERT INTO tenant_members (tenant_id, user_id, role)
     VALUES (?, ?, ?)`,
    [orgId, users[0].id, role]
  );

  return findMembership(users[0].id, orgId);
}

module.exports = {
  findMembership,
  findById,
  listMembers,
  findUserMembership,
  addMember,
};

