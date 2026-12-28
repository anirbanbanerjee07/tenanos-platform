const { query } = require('../config/db');

async function findAll(projectId, tenantId) {
  const [rows] = await query(
    `SELECT t.*, 
            a.name AS assignee_name,
            c.name AS creator_name
     FROM tasks t
     LEFT JOIN users a ON a.id = t.assigned_to
     JOIN users c ON c.id = t.created_by
     WHERE t.project_id = ? AND t.tenant_id = ?
     ORDER BY t.created_at DESC`,
    [projectId, tenantId]
  );

  return rows;
}

async function findById(taskId, projectId, tenantId) {
  const [rows] = await query(
    `SELECT t.*,
            a.name AS assignee_name,
            c.name AS creator_name
     FROM tasks t
     LEFT JOIN users a ON a.id = t.assigned_to
     JOIN users c ON c.id = t.created_by
     WHERE t.id = ? AND t.project_id = ? AND t.tenant_id = ?
     LIMIT 1`,
    [taskId, projectId, tenantId]
  );

  return rows[0] || null;
}

async function create(data) {
  const [result] = await query(
    `INSERT INTO tasks
      (tenant_id, project_id, title, description, status,
       priority, assigned_to, due_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.tenantId,
      data.projectId,
      data.title,
      data.description,
      data.status,
      data.priority,
      data.assignedTo,
      data.dueDate,
      data.createdBy,
    ]
  );

  return findById(result.insertId, data.projectId, data.tenantId);
}

async function update(taskId, projectId, tenantId, data) {
  const allowedFields = {
    title: 'title',
    description: 'description',
    status: 'status',
    priority: 'priority',
    assigned_to: 'assigned_to',
    due_date: 'due_date',
  };

  const fields = [];
  const values = [];

  for (const [key, column] of Object.entries(allowedFields)) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      fields.push(`${column} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length) {
    values.push(taskId, projectId, tenantId);

    await query(
      `UPDATE tasks SET ${fields.join(', ')}
       WHERE id = ? AND project_id = ? AND tenant_id = ?`,
      values
    );
  }

  return findById(taskId, projectId, tenantId);
}

async function remove(taskId, projectId, tenantId) {
  const [result] = await query(
    `DELETE FROM tasks
     WHERE id = ? AND project_id = ? AND tenant_id = ?`,
    [taskId, projectId, tenantId]
  );

  return result.affectedRows > 0;
}

async function isOrganizationMember(userId, tenantId) {
  const [rows] = await query(
    `SELECT id FROM tenant_members
     WHERE user_id = ? AND tenant_id = ?
     LIMIT 1`,
    [userId, tenantId]
  );

  return rows.length > 0;
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
  isOrganizationMember,
};