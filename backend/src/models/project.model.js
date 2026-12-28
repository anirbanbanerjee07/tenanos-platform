
const { query } = require('../config/db');

async function findAll(tenantId) {
  const [rows] = await query(
    `SELECT p.id, p.tenant_id, p.name, p.description, p.status,
            p.start_date, p.due_date, p.created_by,
            p.created_at, p.updated_at, u.name AS creator_name
     FROM projects p
     JOIN users u ON u.id = p.created_by
     WHERE p.tenant_id = ?
     ORDER BY p.created_at DESC`,
    [tenantId]
  );

  return rows;
}

async function findById(projectId, tenantId) {
  const [rows] = await query(
    `SELECT p.id, p.tenant_id, p.name, p.description, p.status,
            p.start_date, p.due_date, p.created_by,
            p.created_at, p.updated_at, u.name AS creator_name
     FROM projects p
     JOIN users u ON u.id = p.created_by
     WHERE p.id = ? AND p.tenant_id = ?
     LIMIT 1`,
    [projectId, tenantId]
  );

  return rows[0] || null;
}

async function create(data) {
  const [result] = await query(
    `INSERT INTO projects
      (tenant_id, name, description, status, start_date, due_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.tenantId,
      data.name,
      data.description,
      data.status,
      data.startDate,
      data.dueDate,
      data.createdBy,
    ]
  );

  return findById(result.insertId, data.tenantId);
}

async function update(projectId, tenantId, data) {
  const fields = [];
  const values = [];

  const allowedFields = {
    name: 'name',
    description: 'description',
    status: 'status',
    start_date: 'start_date',
    due_date: 'due_date',
  };

  for (const [key, column] of Object.entries(allowedFields)) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      fields.push(`${column} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) return findById(projectId, tenantId);

  values.push(projectId, tenantId);

  await query(
    `UPDATE projects SET ${fields.join(', ')}
     WHERE id = ? AND tenant_id = ?`,
    values
  );

  return findById(projectId, tenantId);
}

async function remove(projectId, tenantId) {
  const [result] = await query(
    'DELETE FROM projects WHERE id = ? AND tenant_id = ?',
    [projectId, tenantId]
  );

  return result.affectedRows > 0;
}

module.exports = { findAll, findById, create, update, remove };
